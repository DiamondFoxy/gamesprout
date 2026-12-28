// Tutorials: Physics in Godot. Shorthand is documented in common.mjs, and `second` is
// the other task of a lesson. Every step was done in Godot 4.8 on 28 December 2026 and
// filmed (scripts/videos/godot). The videos show the same steps in the same order. The
// numbers in the texts were measured in the projects of physics.mjs.
import * as c from "./physics.mjs";

const D = "https://docs.godotengine.org/en/stable/";
const RIGID = "tutorials/physics/rigid_body.html";
const BODY = "classes/class_rigidbody2d.html";
const RUN = "Run bar ▸ Run Current Scene (F6)";
const inspector = (path) => "Inspector ▸ " + path;
const plus = (parent) => `Scene dock ▸ ${parent} ▸ +`;
const attach = (name) => `Scene dock ▸ ${name} ▸ Attach Script`;
const pre = [
  "Godot 4.3 or newer, with the project of this task. You can download it above the steps",
  "You can add nodes and run a scene, for example from Godot 4 Fundamentals",
];
/** The lines of a script, counted from 1. */
const code = (text, from, to = from) => ({
  code: [
    "gdscript",
    text
      .split("\n")
      .slice(from - 1, to)
      .join("\n"),
  ],
});
const godot = (name, at, docs, steps, check, mistakes, more = {}) => ({
  ...{ name, at: [at], panel: at[0], docs: D + docs, steps, check, mistakes },
  ...more,
});
const quiz = (question, right, wrong, why, place = 2) => [
  "choice",
  question,
  [right, ...wrong],
  0,
  why,
  place,
];
const end = (task, file) => c.projects[task].end[file];
const kick = c.kick();
const fly = end("3-s2", "rocket.gd");
const vase = end("4-s1", "vase.gd");
const shatter = end("4-s2", "vase.gd");
const bridge = end("5-s2", "main.gd");
const pusher = end("6-s1", "hero.gd");
const heap = end("7-s2", "main.gd");
const cannon = end("8-s1", "cannon.gd");
const slime = end("8-s2", "slime.gd");
const rules = end("8-s2", "main.gd");

const course = {
  "physics-in-godot-1": {
    task: "Let crates fall",
    goal: "Build a crate that falls by itself, and make a small pile of three.",
    why: "With a rigid body, Godot works out falling, hitting and tipping over. You only say what the thing looks like and how large it is.",
    result: "Three crates that fall, collide and tip over, without any code.",
    godot: godot(
      "RigidBody2D",
      ["Scene dock", "Main", "+", "RigidBody2D"],
      RIGID,
      [
        ["Add a RigidBody2D to Main, and name it Crate.", plus("Main")],
        [
          "Add a Sprite2D named Look to it, and drag crate.svg onto Texture.",
          plus("Crate"),
        ],
        [
          "Select Crate and add a CollisionShape2D named Shape. Give it a RectangleShape2D with a Size of 64 and 64.",
          plus("Crate"),
          { see: "The yellow triangle beside Crate is gone." },
        ],
        [
          "Select Crate, and set its Position to 480 and 390.",
          inspector("Transform ▸ Position"),
        ],
        [
          "Copy it with Ctrl+D and set 500 and 260. Copy it once more and set 460 and 130.",
          inspector("Transform ▸ Position"),
          { see: "Crate, Crate2 and Crate3 in the Scene dock." },
        ],
        [
          "Press F6.",
          RUN,
          { see: "The crates fall, and the top one tips over." },
        ],
      ],
      "All three crates lie still in the end, and none is stuck inside of another one.",
      [
        [
          "The crate falls through the ground.",
          "It has no shape, or the shape is not a child of the crate. A yellow triangle shows this.",
        ],
        [
          "Only the picture moves away from its shape.",
          "You moved Look and not Crate. Always move the body, and leave its children at 0.",
        ],
      ],
    ),
    q: quiz(
      "Who moves a RigidBody2D?",
      "The physics of Godot",
      ["Its picture, from frame to frame", "A script that you have to write"],
      "You give it a push or change its settings, and the physics works out the rest.",
    ),
    second: {
      task: "Let things fall differently",
      goal: "Make a safe heavy, let a balloon rise and a parcel glide.",
      why: "Everybody expects heavy things to fall faster. They do not, neither in Godot nor in a room without air. Three settings give each thing its own way of falling.",
      result:
        "Four things that begin at once, and move in three different ways.",
      godot: godot(
        "Gravity Scale",
        ["Inspector", "RigidBody2D", "Gravity Scale"],
        BODY,
        [
          [
            "Press F6 and watch which thing is on the ground first.",
            RUN,
            { see: "Safe, crate and parcel fall equally fast." },
          ],
          [
            "Select Safe, set Mass to 50, and run it again.",
            inspector("Mass"),
            { see: "The safe is not faster than before." },
          ],
          [
            "Select Balloon and set Gravity Scale to -0.1.",
            inspector("Gravity Scale"),
          ],
          [
            "Select Parcel, open Linear, and set Damp to 5.",
            inspector("Linear ▸ Damp"),
          ],
          [
            "Press F6.",
            RUN,
            { see: "Two fall together, one glides, and one flies away." },
          ],
        ],
        "The safe and the crate land at the same moment, although one is fifty times heavier.",
        [
          [
            "The balloon shoots up like a rocket.",
            "The number is too large. -1 is as strong as normal gravity, only upwards. A balloon needs -0.1.",
          ],
          [
            "The parcel hangs in the air.",
            "The Damp is much too high. The final speed is about 980 divided by this number.",
          ],
        ],
      ),
      q: quiz(
        "A safe has fifty times the mass of a crate. Both fall from the same height. What happens?",
        "Both land at the same time",
        ["The safe lands first", "The crate lands first, because it is light"],
        "Gravity pulls harder at the safe, but the safe is also harder to move. Both cancel out.",
        1,
      ),
    },
  },

  "physics-in-godot-2": {
    task: "Make a ball bounce",
    goal: "Give one of two balls a material that lets it bounce.",
    why: "Without a material, a rubber ball lands like a stone. How something bounces tells the player what it is made of.",
    result:
      "One ball that stays on the ground, and one that jumps again and again.",
    godot: godot(
      "Bounce",
      ["Inspector", "Physics Material Override", "Bounce"],
      "classes/class_physicsmaterial.html",
      [
        ["Press F6.", RUN, { see: "Both balls land and stay there." }],
        [
          "Select Rubber. Open the list at Physics Material Override and choose New PhysicsMaterial.",
          inspector("Physics Material Override"),
        ],
        ["Set Bounce to 0.8.", inspector("Physics Material Override ▸ Bounce")],
        [
          "Press F6.",
          RUN,
          {
            see: "The first jump reaches about 60 percent of the height, and every other one less.",
          },
        ],
        [
          "Try other numbers: 0.7 for a football, 0.1 for a stone, and 1 for a magic ball. Then go back to 0.8.",
          inspector("Physics Material Override ▸ Bounce"),
        ],
      ],
      "The left ball lies still at once. The right one needs about six seconds.",
      [
        [
          "Both balls bounce.",
          "They share one material. Open the list at the second ball and choose Make Unique, or Clear.",
        ],
        [
          "The ball does not bounce at all.",
          "You changed Friction and not Bounce, or the ball falls from very low.",
        ],
      ],
    ),
    q: quiz(
      "A ball with a Bounce of 0.8 falls from 100 pixels. How high does it jump?",
      "About 60 pixels",
      ["Exactly 80 pixels", "100 pixels, and then 80"],
      "It keeps 80 percent of its speed. The height depends on the speed times itself: 0.8 times 0.8 is 0.64.",
      1,
    ),
    second: {
      task: "Let things slide",
      goal: "Put rubber, wood and ice on a ramp, and let each of them behave as it should.",
      why: "Friction decides if a ramp is a way up or a slide. Ice levels, brakes and moving boxes all work with this one number.",
      result:
        "Ice that shoots down, wood that follows slowly, and rubber that stays.",
      godot: godot(
        "Friction",
        ["Inspector", "Physics Material Override", "Friction"],
        "classes/class_physicsmaterial.html",
        [
          ["Press F6.", RUN, { see: "Nothing slides, not even the ice." }],
          [
            "Select Ice. Choose New PhysicsMaterial, and set Friction to 0.",
            inspector("Physics Material Override ▸ Friction"),
          ],
          [
            "Select Crate. Give it a material of its own, with a Friction of 0.3.",
            inspector("Physics Material Override ▸ Friction"),
          ],
          [
            "Press F6.",
            RUN,
            {
              see: "The ice is gone after a second. The crate needs about three.",
            },
          ],
          [
            "Think about the ramp: it has a friction, too. The smaller one of both numbers counts.",
            "Scene dock ▸ Ramp",
          ],
        ],
        "The rubber block does not move at all, and the ice is the first one at the bottom.",
        [
          [
            "Everything slides.",
            "The ramp got the material, and not the block. Then its small number counts for all.",
          ],
          [
            "The wood slides as fast as the ice.",
            "Both use the same material. Create a new one for each, and do not copy it.",
          ],
        ],
      ),
      q: quiz(
        "A rubber block with a friction of 1 lies on a ramp with a friction of 0. What happens?",
        "It slides, because the smaller number counts",
        [
          "It stays, because the larger number counts",
          "It slides at half speed, because the middle counts",
        ],
        "So one icy floor is enough, and you need not change every thing on it.",
        1,
      ),
    },
  },

  "physics-in-godot-3": {
    task: "Kick a ball",
    goal: "Give the ball one push with the space bar, and learn what its mass does.",
    why: "Kicks, jumps, explosions and shots are all the same: one short push. Afterwards, the physics does the rest.",
    result: "A ball that flies in an arc, and hits the crates.",
    godot: godot(
      "apply_central_impulse",
      ["Script", "ball.gd", "apply_central_impulse"],
      BODY + "#class-rigidbody2d-method-apply-central-impulse",
      [
        ["Select Ball and attach a script without a template.", attach("Ball")],
        [
          "Write down the kick: 500 to the right and 400 up.",
          "Script ▸ ball.gd",
          code(kick, 3),
        ],
        [
          "Use it when the space bar is pressed.",
          "Script ▸ ball.gd ▸ _physics_process",
          code(kick, 5, 7),
        ],
        [
          "Press F6, and then the space bar.",
          RUN,
          { see: "The ball flies in an arc and rolls against the crates." },
        ],
        [
          "Select Ball, set Mass to 3, and kick again.",
          inspector("Mass"),
          { see: "The ball hardly gets off the ground." },
        ],
        [
          "Give the kick three times the strength, and try it.",
          "Script ▸ ball.gd",
          {
            ...code(end("3-s1", "ball.gd"), 3),
            see: "The ball flies as before, and hits the crates harder.",
          },
        ],
      ],
      "One press is one kick. Holding the key changes nothing.",
      [
        [
          "The ball flies down into the ground.",
          "In 2D, up is minus. The second number of the kick has to be negative.",
        ],
        [
          "The ball gets faster and faster.",
          "You used is_action_pressed. It is true in every tick, so the ball is kicked 60 times in a second.",
        ],
      ],
    ),
    q: quiz(
      "A ball has a mass of 3 and gets an impulse of 600. How fast is it?",
      "200 pixels in a second",
      ["600 pixels in a second", "1800 pixels in a second"],
      "An impulse is shared out over the mass: 600 divided by 3.",
      2,
    ),
    second: {
      task: "Fly a rocket",
      goal: "Push a rocket as long as a key is held, and steer it.",
      why: "A motor, the wind and a magnet push all the time. For them there is a force, which is added again in every tick.",
      result: "A rocket that you keep in the air with short bursts.",
      godot: godot(
        "apply_central_force",
        ["Script", "rocket.gd", "apply_central_force"],
        BODY + "#class-rigidbody2d-method-apply-central-force",
        [
          [
            "Select Rocket and attach a script without a template.",
            attach("Rocket"),
          ],
          [
            "Push it up while the up key is held, and show the flame.",
            "Script ▸ rocket.gd",
            code(c.fly(500), 3, 9),
          ],
          [
            "Press F6 and hold the up key.",
            RUN,
            { see: "The flame burns, but the rocket stays on the ground." },
          ],
          [
            "Gravity pulls with 980. Set THRUST to 1600 and try again.",
            "Script ▸ rocket.gd",
            { ...code(fly, 3), see: "The rocket takes off." },
          ],
          [
            "Add two lines that push it to the side.",
            "Script ▸ rocket.gd ▸ _physics_process",
            code(fly, 10, 11),
          ],
          [
            "Press F6. Hold the up key only for short moments, and steer with left and right.",
            RUN,
            { see: "The rocket hovers, and moves to the side." },
          ],
        ],
        "When you let go of all keys, the rocket still rises for a moment, and then falls.",
        [
          [
            "The rocket does not take off.",
            "The force has to be larger than its mass times 980.",
          ],
          [
            "The rocket turns and lies down.",
            "Lock Rotation is off. You find it in the Inspector under Deactivation.",
          ],
        ],
      ),
      q: quiz(
        "What is the difference between an impulse and a force?",
        "An impulse works once, and a force in every tick",
        [
          "An impulse is for heavy things, and a force for light ones",
          "An impulse goes up, and a force goes to the side",
        ],
        "A kick is an impulse, and a motor is a force.",
        0,
      ),
    },
  },

  "physics-in-godot-4": {
    task: "Measure a hit",
    goal: "Let a vase tell how fast it was when it hit the ground.",
    why: "Damage, sounds and breaking all begin with the same question: how hard was it? Godot only answers when you switch it on.",
    result: "A number in the corner, right after the hit.",
    godot: godot(
      "Contact Monitor",
      ["Inspector", "RigidBody2D", "Solver", "Contact Monitor"],
      BODY + "#class-rigidbody2d-property-contact-monitor",
      [
        [
          "Select Vase, open Solver, and switch Contact Monitor on.",
          inspector("Solver ▸ Contact Monitor"),
        ],
        [
          "Set Max Contacts Reported to 4.",
          inspector("Solver ▸ Max Contacts Reported"),
        ],
        [
          "Attach a script to Vase. Listen to the signal body_entered.",
          attach("Vase"),
          code(vase, 3, 6),
        ],
        [
          "Remember the speed in every tick.",
          "Script ▸ vase.gd ▸ _physics_process",
          code(vase, 8, 9),
        ],
        [
          "Write the speed on the label when something is hit.",
          "Script ▸ vase.gd ▸ _on_body_entered",
          code(vase, 11, 12),
        ],
        ["Press F6.", RUN, { see: "Hit with about 750." }],
      ],
      "Lift the vase higher, and the number grows. Put it lower, and it gets smaller.",
      [
        [
          "The signal never comes.",
          "Contact Monitor is off, or Max Contacts Reported is still 0. Both are needed.",
        ],
        [
          "The number is always nearly 0.",
          "You read linear_velocity inside of the function. There, the vase has already stopped.",
        ],
      ],
    ),
    q: quiz(
      "Why does the script remember the speed before the hit?",
      "After the hit, the body is already slow",
      [
        "The label can only show old numbers",
        "Godot forgets the speed of every body",
      ],
      "The signal arrives when the hit is over.",
      2,
    ),
    second: {
      task: "Break it",
      goal: "Let a vase burst into six shards, but only at a hard hit.",
      why: "Things that break make a world feel real. The trick is simple: take the whole thing away, and put pieces in its place.",
      result:
        "The vase from high up breaks, and the one from low down stays whole.",
      godot: godot(
        "call_deferred",
        ["Script", "vase.gd", "call_deferred"],
        "classes/class_callable.html#class-callable-method-call-deferred",
        [
          [
            "Look at shard.tscn: a small RigidBody2D. Then open vase.gd.",
            "FileSystem dock ▸ shard.tscn",
          ],
          [
            "Load the shard below the first line.",
            "Script ▸ vase.gd",
            code(shatter, 3),
          ],
          [
            "Put this in the place of pass. A soft hit ends here.",
            "Script ▸ vase.gd ▸ _on_body_entered",
            code(shatter, 13, 14),
          ],
          [
            "Make six shards, and let each one fly away from the middle.",
            "Script ▸ vase.gd ▸ _on_body_entered",
            code(shatter, 15, 20),
          ],
          [
            "Remove the vase itself.",
            "Script ▸ vase.gd ▸ _on_body_entered",
            code(shatter, 21),
          ],
          [
            "Press F6.",
            RUN,
            { see: "Six blue shards fly apart. The other vase is whole." },
          ],
        ],
        "In the Remote view of the Scene dock, the first vase is gone while the game runs.",
        [
          [
            "Red text: Can't change this state while flushing queries.",
            "New bodies were added in the middle of the physics. Use add_sibling.call_deferred instead of add_sibling.",
          ],
          [
            "Both vases break, or none.",
            "Compare the 500 with the numbers from the first task, and choose one in between.",
          ],
        ],
      ),
      q: quiz(
        "What does call_deferred do?",
        "It waits with a call until the physics is ready",
        [
          "It makes a call two times as fast",
          "It repeats a call until it works",
        ],
        "While Godot works out hits, bodies must not be added.",
        1,
      ),
    },
  },

  "physics-in-godot-5": {
    task: "Hang a wrecking ball",
    goal: "Tie an iron ball to a hook, so that it swings into a tower.",
    why: "Doors, wheels, lamps and ropes are bodies that hold on to each other. A joint is this hold.",
    result: "A heavy ball that sweeps three crates away.",
    godot: godot(
      "PinJoint2D",
      ["Scene dock", "Main", "+", "PinJoint2D"],
      "classes/class_pinjoint2d.html",
      [
        [
          "Press F6.",
          RUN,
          { see: "The ball falls down. The rope is only a picture." },
        ],
        ["Add a PinJoint2D to Main and name it Pin.", plus("Main")],
        [
          "Set its Position to 560 and 60. This is where the hook is.",
          inspector("Transform ▸ Position"),
        ],
        [
          "At Node A, press Assign and choose Hook.",
          inspector("Joint2D ▸ Node A"),
        ],
        [
          "At Node B, press Assign and choose Ball.",
          inspector("Joint2D ▸ Node B"),
        ],
        [
          "Press F6.",
          RUN,
          { see: "The ball swings down and sweeps the crates away." },
        ],
      ],
      "The yellow triangle beside Pin is gone, and the rope always has the same length.",
      [
        [
          "The ball falls as if there were no joint.",
          "Node A or Node B is empty. A joint needs two bodies.",
        ],
        [
          "The ball turns around itself and does not swing.",
          "The joint lies at the ball. Its position is the point around which everything turns, so it belongs to the hook.",
        ],
      ],
      {
        notes:
          "The Physics Lab of this app has a part about joints. There you can change length, mass and spring, and watch the swing.",
      },
    ),
    q: quiz(
      "Where does the PinJoint2D of a door belong?",
      "At its hinge",
      ["At its handle", "In the middle of the door"],
      "The joint is the point around which both bodies turn.",
      0,
    ),
    second: {
      task: "Build a bridge with a script",
      goal: "Join nine planks into a bridge that gives way when something lands on it.",
      why: "Chains and bridges need the same joint again and again. A loop does this without a mistake, and a longer bridge is only another number.",
      result: "A hanging bridge that carries two crates.",
      godot: godot(
        "node_a and node_b",
        ["Script", "main.gd", "PinJoint2D.new()"],
        "classes/class_joint2d.html",
        [
          [
            "Look at plank.tscn: a RigidBody2D, 56 pixels wide. Then open main.gd.",
            "FileSystem dock ▸ plank.tscn",
          ],
          [
            "Make nine planks side by side. The first neighbour is the left wall.",
            "Script ▸ main.gd ▸ _ready",
            code(bridge, 3, 10),
          ],
          [
            "Pin each plank to the one before it, and the last one to the right wall.",
            "Script ▸ main.gd ▸ _ready",
            code(bridge, 11, 13),
          ],
          [
            "Write the function that makes one joint.",
            "Script ▸ main.gd ▸ pin",
            code(bridge, 15, 20),
          ],
          [
            "Press F6.",
            RUN,
            { see: "Two crates land on the bridge. It bends, and it holds." },
          ],
        ],
        "The bridge hangs lower where the crates lie, and no plank falls down.",
        [
          [
            "The planks fall down one by one.",
            "The joint was not added to the scene, or node_a was set before add_child.",
          ],
          [
            "The planks jump around wildly.",
            "Two planks push each other away. Their shapes must be a little smaller than the distance, here 54 of 56 pixels.",
          ],
        ],
      ),
      q: quiz(
        "Nine planks hang between two walls. How many joints are needed?",
        "Ten",
        ["Nine", "Eighteen"],
        "One before each plank, and one more after the last one.",
        1,
      ),
    },
  },

  "physics-in-godot-6": {
    task: "Let the hero push crates",
    goal: "Give the hero the strength to move a crate, but not too fast.",
    why: "A CharacterBody2D follows your script and not the physics. So a crate is a wall for it, until you write the push yourself.",
    result: "A hero who pushes a crate in front of him at walking speed.",
    godot: godot(
      "get_slide_collision",
      ["Script", "hero.gd", "get_slide_collision"],
      "tutorials/physics/using_character_body_2d.html",
      [
        [
          "Press F6 and walk to the right.",
          RUN,
          { see: "The hero stops at the crate." },
        ],
        [
          "Open hero.gd. Write down the strength of a push, and the highest speed.",
          "Script ▸ hero.gd",
          code(pusher, 4, 5),
        ],
        [
          "After move_and_slide, go through everything that the hero has touched.",
          "Script ▸ hero.gd ▸ _physics_process",
          code(pusher, 15, 17),
        ],
        [
          "Push it when it is a rigid body, and still slow.",
          "Script ▸ hero.gd ▸ _physics_process",
          code(pusher, 18, 19),
        ],
        [
          "Press F6 and push.",
          RUN,
          { see: "The crate slides along in front of the hero." },
        ],
      ],
      "The crate stops soon after you let go of the key, because of its friction.",
      [
        [
          "The crate shoots out of the picture, and takes the hero along.",
          "The part with LIMIT is missing. Each touch adds a push, and there are several in every tick.",
        ],
        [
          "The crate jumps when the hero stands on it.",
          "Only the sideways part may push. This is why the second number is 0.",
        ],
      ],
    ),
    q: quiz(
      "Why does a CharacterBody2D not push a crate by itself?",
      "Your script moves it, and not the physics",
      ["It is lighter than every rigid body", "It has no shape for hits"],
      "It only stops at things. Pushing them is up to you.",
      0,
    ),
    second: {
      task: "Make a wind",
      goal: "Build a place in which everything is lifted up.",
      why: "Fans, water, deep space and magic all work in the same way: in this area, another gravity counts.",
      result: "A fan that throws a crate into the air.",
      godot: godot(
        "Space Override",
        ["Inspector", "Area2D", "Gravity", "Space Override"],
        "classes/class_area2d.html",
        [
          [
            "Add an Area2D to Main and name it Wind. Set its Position to 600 and 270.",
            plus("Main"),
          ],
          [
            "Add a CollisionShape2D with a RectangleShape2D. Its Size is 128 and 340.",
            plus("Wind"),
          ],
          [
            "Select Wind, open Gravity, and set Space Override to Combine.",
            inspector("Gravity ▸ Space Override"),
          ],
          [
            "Set the Y of Direction to -1, and Gravity to 1500.",
            inspector("Gravity ▸ Direction"),
          ],
          [
            "Open Linear Damp. Set Space Override to Combine, and Linear Damp to 1.",
            inspector("Linear Damp ▸ Space Override"),
          ],
          [
            "Press F6 and push the crate onto the fan.",
            RUN,
            { see: "The crate flies up and lands on the other side." },
          ],
        ],
        "The hero can walk through the wind, and is not lifted.",
        [
          [
            "The crate gets lighter, but does not rise.",
            "The gravity of the area has to be larger than the normal 980.",
          ],
          [
            "Nothing happens in the wind.",
            "Space Override is still Disabled, or the area has no shape.",
          ],
        ],
        {
          notes:
            "Combine adds to the normal gravity, and Replace takes its place. For a level in space, use an area with Replace and a Gravity of 0.",
        },
      ),
      q: quiz(
        "An area should feel like deep space. What do you set?",
        "Replace, with a Gravity of 0",
        ["Combine, with a Gravity of 0", "Disabled, with a Gravity of 980"],
        "Combine with 0 adds nothing, so everything would fall as before.",
        1,
      ),
    },
  },

  "physics-in-godot-7": {
    task: "Stop a fast ball",
    goal: "Find out why a fast ball flies through a wall, and prevent it.",
    why: "This mistake is in nearly every game with bullets. It has a name, tunneling, and it can be explained with one division.",
    result: "A thin wall that holds the fastest ball.",
    godot: godot(
      "Continuous CD",
      ["Inspector", "RigidBody2D", "Solver", "Continuous CD"],
      BODY + "#class-rigidbody2d-property-continuous-cd",
      [
        [
          "Press F6, and then the space bar.",
          RUN,
          { see: "The ball flies through the wall." },
        ],
        [
          "Open main.gd and look at the speed: 9000 pixels in a second.",
          "Script ▸ main.gd",
          code(c.shooter, 9),
        ],
        [
          "Divide it by the 60 ticks of a second. The ball jumps 150 pixels at once, and the wall has 8.",
          "Your notes",
        ],
        [
          "Open ball.tscn and select Ball. Open Solver, set Continuous CD to Cast Ray, and save.",
          inspector("Solver ▸ Continuous CD"),
        ],
        [
          "Go back to main, press F6, and shoot again.",
          RUN,
          { see: "The ball stops at the wall and falls down." },
        ],
      ],
      "Shoot ten times. No ball gets through.",
      [
        [
          "The ball still gets through.",
          "ball.tscn was not saved. The star beside its name in the tab shows this.",
        ],
        [
          "The game gets slower with many balls.",
          "Use Continuous CD only for fast and small things. For real bullets, a ray is even cheaper.",
        ],
      ],
    ),
    q: quiz(
      "A ball flies 6000 pixels in a second. How far does it jump in one of 60 ticks?",
      "100 pixels",
      ["60 pixels", "6000 pixels"],
      "6000 divided by 60. Every wall that is thinner can be missed.",
      0,
    ),
    second: {
      task: "Let bodies sleep",
      goal: "Count how many of 40 crates Godot still works on.",
      why: "A level can hold hundreds of crates, as long as most of them rest. Those who know this do not wake them for nothing.",
      result: "A number that goes from 40 to nearly 0.",
      godot: godot(
        "sleeping",
        ["Script", "main.gd", "sleeping"],
        BODY + "#class-rigidbody2d-property-sleeping",
        [
          ["Press F6.", RUN, { see: "40 crates fall and then lie still." }],
          [
            "Open main.gd and count the bodies that do not sleep.",
            "Script ▸ main.gd ▸ _physics_process",
            code(heap, 11, 16),
          ],
          [
            "Write the number on the label.",
            "Script ▸ main.gd ▸ _physics_process",
            code(heap, 17),
          ],
          [
            "Push the last crate with the space bar.",
            "Script ▸ main.gd ▸ _physics_process",
            code(heap, 18, 19),
          ],
          [
            "Press F6 and wait for three seconds.",
            RUN,
            { see: "Awake: 40, and then nearly 0." },
          ],
          [
            "Press the space bar.",
            "Game window",
            {
              see: "The number jumps to 5, the crates of this tower. One stays awake: it falls out of the picture and never rests.",
            },
          ],
        ],
        "The number stays low as long as nobody touches the towers.",
        [
          [
            "The number stays at 40.",
            "Something moves the bodies in every tick, or Can Sleep is off under Deactivation.",
          ],
          [
            "A sleeping crate hangs in the air.",
            "The thing below it was removed without a touch. Set sleeping to false for the crates around it.",
          ],
        ],
      ),
      q: quiz(
        "What wakes a sleeping body?",
        "A touch or a push",
        ["The next frame", "A look at it with the camera"],
        "Until then, Godot leaves it out, and that saves time.",
        2,
      ),
    },
  },

  "physics-in-godot-8": {
    task: "Build a cannon",
    goal: "Turn a cannon with two keys, load it with the space bar, and shoot.",
    why: "Aiming, loading and letting go is a complete small game. All that you learned about pushes comes together here.",
    result: "A cannon with a bar for its power.",
    godot: godot(
      "transform.x",
      ["Script", "cannon.gd", "transform.x"],
      "tutorials/math/matrices_and_transforms.html",
      [
        [
          "Open cannon.gd. Turn the cannon with the up and down keys, between flat and steep.",
          "Script ▸ cannon.gd",
          code(cannon, 3, 8),
        ],
        [
          "Let the power grow while the space bar is held, and shoot when it is released.",
          "Script ▸ cannon.gd ▸ _physics_process",
          code(cannon, 9, 12),
        ],
        [
          "Show the power with the red bar.",
          "Script ▸ cannon.gd ▸ _physics_process",
          code(cannon, 13),
        ],
        [
          "Make a ball in front of the barrel, and give it its speed.",
          "Script ▸ cannon.gd ▸ shoot",
          code(cannon, 15, 20),
        ],
        [
          "Press F6. Shoot once with a short press, and once with a long one.",
          RUN,
          { see: "The longer you hold, the further the ball flies." },
        ],
      ],
      "The ball always leaves the cannon in the direction of its barrel.",
      [
        [
          "The ball flies to the right, no matter where the cannon looks.",
          "Use transform.x and not Vector2.RIGHT. It turns together with the cannon.",
        ],
        [
          "The cannon shoots without an end.",
          "The power is not set back to 0 after the shot.",
        ],
      ],
    ),
    q: quiz(
      "What is transform.x?",
      "The direction to which the node looks",
      [
        "The distance of the node from the left edge",
        "The width of the node in pixels",
      ],
      "It turns with the node. For a node that is not turned, it points to the right.",
      0,
    ),
    second: {
      task: "Finish the game",
      goal: "Let the slimes vanish at a hard hit, count them, and end the game.",
      why: "A game needs an aim. Here, every part tells the next one: the hit tells the slime, and the slime tells the game.",
      result: "A small game that you can win and begin again.",
      godot: godot(
        "Signals of many nodes",
        ["Script", "main.gd", "_ready"],
        "getting_started/step_by_step/signals.html",
        [
          [
            "Open slime.gd and add a signal.",
            "Script ▸ slime.gd",
            code(slime, 3),
          ],
          [
            "Let the slime vanish when it was hit harder than 200. Write body instead of _body.",
            "Script ▸ slime.gd ▸ _on_body_entered",
            code(slime, 14, 23),
          ],
          [
            "Let it vanish, too, when it falls out of the picture.",
            "Script ▸ slime.gd ▸ _physics_process",
            code(slime, 11, 12),
          ],
          [
            "Attach a script to Main. Count the slimes, and listen to each of them.",
            attach("Main"),
            code(rules, 3, 8),
          ],
          [
            "Count down, and show it.",
            "Script ▸ main.gd ▸ _on_slime_gone",
            code(rules, 10, 14),
          ],
          [
            "Begin again with R. Then press F6 and play.",
            "Script ▸ main.gd ▸ _unhandled_key_input",
            {
              ...code(rules, 16, 18),
              see: "You did it! Press R",
            },
          ],
        ],
        "With R, all crates and slimes are back in their places.",
        [
          [
            "The slimes vanish at the start.",
            "They fall a little when the game begins. Place them directly on the crates, or raise the 200.",
          ],
          [
            "The game counts too far, down to -1.",
            "A slime was counted twice. The question is_queued_for_deletion in vanish prevents this.",
          ],
        ],
      ),
      q: quiz(
        "How does Main know that a slime is gone?",
        "The slime sends a signal",
        [
          "Main looks at all slimes in every frame",
          "The ball tells it to Main",
        ],
        "So a slime needs to know nothing about the game, and works in every level.",
        2,
      ),
    },
  },
};

export default Object.fromEntries(
  Object.entries(course).map(([id, { second, ...lesson }]) => [
    id,
    {
      engines: ["godot"],
      pre,
      ...lesson,
      second: { engines: ["godot"], pre, ...second },
    },
  ]),
);
