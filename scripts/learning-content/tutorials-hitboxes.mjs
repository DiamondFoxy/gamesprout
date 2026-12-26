// Tutorials: Hitboxes and Hurtboxes in Godot. Shorthand is documented in common.mjs,
// and `second` is the other task of a lesson. Every step was done in Godot 4.8 on
// 26 December 2026 and filmed (scripts/videos/godot). The videos show the same steps
// in the same order.
import * as c from "./hitboxes.mjs";

const D = "https://docs.godotengine.org/en/stable/";
const PHYSICS = D + "tutorials/physics/physics_introduction.html";
const AREAS = D + "tutorials/physics/using_area_2d.html";
const gd = (text) => ({
  code: ["gdscript", text.replace(/^\n+/, "").trimEnd()],
});
const lines = (text, from, to) =>
  text
    .split("\n")
    .slice(from - 1, to)
    .join("\n");
const finished = (task, file) => c.projects[task].end[file];
const RUN = "Run bar ▸ Run Current Scene (F6)";
const inspector = (path) => "Inspector ▸ " + path;
const plus = (parent) => `Scene dock ▸ ${parent} ▸ +`;
const pre = [
  "Godot 4.3 or newer, with the project of this task. You can download it above the steps",
  "Move with the arrow keys, and strike or shoot with Space",
];
const godot = (name, at, docs, steps, check, mistakes, more = {}) => ({
  ...{ name, at: [at], panel: at[0], docs, steps, check, mistakes },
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

const course = {
  "hitboxes-in-godot-1": {
    task: "Give the hero a body",
    goal: "Add a collision box, so that the hero stands on the ground.",
    why: "A picture is only paint. Without a shape, everything in the game goes through everything else.",
    result: "A hero who stands, walks and jumps.",
    pre,
    godot: godot(
      "CollisionShape2D",
      ["Scene dock", "Hero", "+", "CollisionShape2D"],
      PHYSICS,
      [
        [
          "Press F6 and watch the hero.",
          RUN,
          { see: "The hero falls through the ground." },
        ],
        ["Select Hero and add a CollisionShape2D. Name it Body.", plus("Hero")],
        [
          "Open the list beside Shape and choose RectangleShape2D.",
          inspector("Shape"),
        ],
        [
          "Set Size to 40 and 92, a little smaller than the picture.",
          inspector("Shape ▸ Size"),
        ],
        [
          "Press F6, walk and jump.",
          RUN,
          { see: "The hero stands on the ground." },
        ],
      ],
      "The yellow warning at Hero is gone, and the hero no longer falls.",
      [
        [
          "The hero floats above the ground.",
          "The box is larger than the picture. Make its Size smaller.",
        ],
        [
          "The shape has no effect.",
          "It has to be a child of Hero, not of Main.",
        ],
      ],
    ),
    q: quiz(
      "Why is the box a little smaller than the picture?",
      "Touching empty air would feel unfair",
      ["Small boxes are easier to draw", "Godot does not allow large boxes"],
      "Most players never notice a box that is too small, and always one that is too large.",
      3,
    ),
    second: {
      task: "Choose the right shape",
      goal: "Replace the box with a capsule, so that the hero no longer gets stuck.",
      why: "The shape decides how a character moves over edges, steps and slopes.",
      result: "A hero who walks over a flat board without stopping.",
      pre,
      godot: godot(
        "CapsuleShape2D",
        ["Inspector", "Shape", "CapsuleShape2D"],
        D + "tutorials/physics/collision_shapes_2d.html",
        [
          [
            "Press F6 and walk to the right.",
            RUN,
            { see: "The hero is stuck at a board of 5 pixels." },
          ],
          [
            "Select Body, open the list beside Shape and choose CapsuleShape2D.",
            inspector("Shape"),
          ],
          [
            "Set Height to 92 and Radius to 20.",
            inspector("Shape ▸ Height and Radius"),
          ],
          [
            "Press F6 and walk the same way.",
            RUN,
            { see: "The round end slides over the edge." },
          ],
        ],
        "The hero gets to the end of the board without jumping.",
        [
          [
            "The capsule lies on its side.",
            "Height is smaller than twice the Radius. Set Height first.",
          ],
          [
            "The hero slides at the edge of a platform.",
            "This is the price of a round end. Many games accept it, others use a box and make steps into slopes.",
          ],
        ],
      ),
      q: quiz(
        "Which shape fits a flying ball?",
        "CircleShape2D",
        ["RectangleShape2D", "ConcavePolygonShape2D"],
        "Take the simplest shape that fits. A circle is the fastest of all.",
      ),
    },
  },

  "hitboxes-in-godot-2": {
    task: "Make the hero vulnerable",
    goal: "Add a hurtbox, the area in which something can hurt.",
    why: "The body is for walls. Pain needs an area of its own, which can be smaller, larger, or switched off.",
    result: "Spikes that take 10 of the health.",
    pre,
    godot: godot(
      "Hurtbox",
      ["Scene dock", "Hero", "+", "Area2D"],
      AREAS,
      [
        [
          "Press F6 and walk over the spikes.",
          RUN,
          { see: "Nothing happens." },
        ],
        [
          "Add an Area2D to Hero and name it Hurtbox. Give it a CollisionShape2D named Shape, with a RectangleShape2D of 40 by 88.",
          plus("Hero"),
        ],
        [
          "Select Hurtbox, press the button with the scroll and switch Template off. Write the script.",
          "Script ▸ hurtbox.gd",
          gd(c.hurtbox),
        ],
        [
          "Open hero.gd and add the reaction below the variable health.",
          "Script ▸ hero.gd",
          gd(lines(finished("2-s1", "hero.gd"), 9, 14)),
        ],
        [
          "Press F6 and walk over the spikes again.",
          RUN,
          { see: "The number above the hero is 90." },
        ],
      ],
      "Each time you walk onto the spikes, you lose 10.",
      [
        [
          "The game stops with “null instance”.",
          "The node has to be named Hurtbox exactly, and lie below Hero.",
        ],
        [
          "The number does not change.",
          "The Area2D needs a CollisionShape2D with a shape. Look for a yellow triangle.",
        ],
      ],
    ),
    q: quiz(
      "What is a hurtbox?",
      "The area in which a character can be hit",
      ["The area that deals damage", "The box that stops at walls"],
      "It belongs to the one who suffers. The other half, the hitbox, belongs to the weapon.",
    ),
    second: {
      task: "Make the sword dangerous",
      goal: "Add a hitbox to the sword that finds every hurtbox.",
      why: "With one hitbox script, every sword, trap and fireball in your game can do damage.",
      result: "A dummy that loses 10 with every strike.",
      pre,
      godot: godot(
        "Hitbox",
        ["Scene dock", "Sword", "+", "Area2D"],
        AREAS,
        [
          ["Add an Area2D to Sword and name it Hitbox.", plus("Sword")],
          [
            "Give it a CollisionShape2D named Shape, with a RectangleShape2D of 16 by 62. Set Position Y to −44, so it lies on the blade.",
            plus("Hitbox"),
          ],
          [
            "Give Hitbox a script. @export shows the damage in the Inspector.",
            "Script ▸ hitbox.gd",
            gd(lines(c.hitbox, 1, 4)),
          ],
          [
            "Listen for other areas. Only a Hurtbox has to take the damage.",
            "Script ▸ hitbox.gd",
            gd(lines(c.hitbox, 6, 11)),
          ],
          [
            "Press F6 and strike twice with Space.",
            RUN,
            { see: "The dummy goes from 100 to 80." },
          ],
        ],
        "The number above the dummy falls by 10 with each strike.",
        [
          [
            "“Hurtbox” is not declared.",
            "hurtbox.gd has to begin with class_name Hurtbox. It is already in this project.",
          ],
          [
            "The sword swings through the dummy.",
            "The shape is at the wrong place. The next lessons show how to see it in the game.",
          ],
        ],
      ),
      q: quiz(
        "Who has the hitbox?",
        "The weapon or the trap",
        ["The one who is hurt", "The ground"],
        "Hitbox hits, hurtbox hurts. Many characters have both.",
        3,
      ),
    },
  },

  "hitboxes-in-godot-3": {
    task: "Sort things into layers",
    goal: "Give the collision layers names, and put each hurtbox into its group.",
    why: "At the moment, the hero is hit by the hero's own sword. Groups are the clean way out.",
    result: "Three named layers, and two hurtboxes in different groups.",
    pre,
    godot: godot(
      "Collision layers",
      ["Inspector", "Collision", "Layer"],
      PHYSICS + "#collision-layers-and-masks",
      [
        ["Press F6 and strike.", RUN, { see: "The hero loses health, too." }],
        [
          "Open Project ▸ Project Settings, search for 2d physics and choose Layer Names. Write world, player and enemy into the first three.",
          "Project Settings ▸ Layer Names ▸ 2D Physics",
        ],
        [
          "Select the Hurtbox of Hero. In Collision ▸ Layer, switch 1 off and 2 on.",
          inspector("Collision ▸ Layer"),
        ],
        [
          "Select the Hurtbox of Dummy. Switch 1 off and 3 on.",
          inspector("Collision ▸ Layer"),
        ],
        [
          "Press F6 and strike.",
          RUN,
          { see: "Nobody is hit. The sword still looks for layer 1 only." },
        ],
      ],
      "When you rest the mouse on a layer button, you read its name.",
      [
        [
          "I chose the wrong Hurtbox.",
          "There are two. Look at the node above it in the Scene dock.",
        ],
        [
          "The names are not shown.",
          "Names are only a help for you. Godot counts with the numbers.",
        ],
      ],
    ),
    q: quiz(
      "What does Layer say about a thing?",
      "In which groups it lies",
      ["What it looks for", "How strong it is"],
      "Layer means: here I am. The next task is about the other half, the mask.",
    ),
    second: {
      task: "Choose what the sword looks for",
      goal: "Set the masks, so that the sword only hits enemies.",
      why: "One wrong mask is behind most of the hits that should not happen.",
      result: "A sword that cannot hurt the hero.",
      pre,
      godot: godot(
        "Collision masks",
        ["Inspector", "Collision", "Mask"],
        PHYSICS + "#collision-layers-and-masks",
        [
          [
            "Press F6 and strike.",
            RUN,
            {
              see: "Both lose health, because the sword looks into all three groups.",
            },
          ],
          [
            "Select Hitbox. In Mask, switch 1 and 2 off. Only 3 stays on.",
            inspector("Collision ▸ Mask"),
          ],
          [
            "In Layer, switch 1 off. Nobody has to find a sword.",
            inspector("Collision ▸ Layer"),
          ],
          [
            "Select each Hurtbox and switch 1 off in Mask. They wait, and look for nothing.",
            inspector("Collision ▸ Mask"),
          ],
          [
            "Press F6 and strike.",
            RUN,
            { see: "Only the dummy loses health." },
          ],
        ],
        "After ten strikes the hero still has 100.",
        [
          [
            "Nobody is hit.",
            "The mask of the hitbox and the layer of the hurtbox need the same number.",
          ],
          [
            "An enemy should hit the hero as well.",
            "Give its hitbox the mask 2, the group of the player.",
          ],
        ],
      ),
      q: quiz(
        "A trap should hurt the player and enemies. What do you set?",
        "Mask 2 and 3 at the hitbox of the trap",
        ["Layer 2 and 3 at the hitbox of the trap", "Mask 1 at both hurtboxes"],
        "The one who looks has the mask. The trap looks for both groups.",
        3,
      ),
    },
  },

  "hitboxes-in-godot-4": {
    task: "Hit only while striking",
    goal: "Let the hitbox sleep, and wake it for the short time of the strike.",
    why: "A sword that hurts by touching feels wrong. Every good fighting game knows exactly when a strike is dangerous.",
    result: "Touching is harmless, and each strike counts once.",
    pre,
    godot: godot(
      "Attack detection",
      ["Inspector", "Disabled"],
      D + "classes/class_collisionshape2d.html",
      [
        [
          "Press F6 and only walk against the dummy.",
          RUN,
          { see: "It loses 10, although you did not strike." },
        ],
        [
          "Select the Shape of the Hitbox and switch Disabled on.",
          inspector("Disabled"),
        ],
        [
          "Open sword.gd. Wake the shape when the strike begins.",
          "Script ▸ sword.gd ▸ below busy = true",
          gd("\t$Hitbox/Shape.disabled = false"),
        ],
        [
          "Let it sleep again after the first movement.",
          "Script ▸ sword.gd ▸ below the first await",
          gd("\t$Hitbox/Shape.disabled = true"),
        ],
        [
          "Press F6, walk against the dummy and strike twice.",
          RUN,
          { see: "Only the strikes count." },
        ],
      ],
      "You can stand beside the dummy as long as you like.",
      [
        [
          "Godot says that you cannot change this while queries are flushed.",
          'You are inside of a signal such as area_entered. Write set_deferred("disabled", true) there.',
        ],
        [
          "The strike hits twice.",
          "The shape is still awake on the way back. It has to sleep before that.",
        ],
      ],
      {
        notes:
          "You can play with these times in the Physics Lab of this app, under Hitboxes.",
      },
    ),
    q: quiz(
      "What is the active time of an attack?",
      "The time in which its hitbox can hit",
      [
        "The time until you can attack again",
        "The length of the whole animation",
      ],
      "Before it is the wind-up, and after it the recovery. The three together make an attack fair.",
    ),
    second: {
      task: "Feel the damage",
      goal: "Show each hit with a flash, protect the dummy for a moment, and let it disappear at 0.",
      why: "Players look at the fight, not at numbers. A flash tells them at once that they have hit.",
      result: "A dummy that flashes white and is gone after ten strikes.",
      pre,
      godot: godot(
        "Damage detection",
        ["Script", "dummy.gd"],
        AREAS,
        [
          [
            "Open dummy.gd and add a variable for the protection.",
            "Script ▸ dummy.gd",
            gd(lines(c.dummySafe, 4, 4)),
          ],
          [
            "Do nothing while it is safe. maxi keeps the health at 0 or above.",
            "Script ▸ dummy.gd ▸ _on_hurt",
            gd(lines(c.dummySafe, 10, 13)),
          ],
          [
            "Let it disappear at 0.",
            "Script ▸ dummy.gd ▸ _on_hurt",
            gd(lines(c.dummySafe, 14, 16)),
          ],
          [
            "Turn it white for 0.4 seconds and protect it for this time.",
            "Script ▸ dummy.gd ▸ _on_hurt",
            gd(lines(c.dummySafe, 17, 21)),
          ],
          [
            "Press F6 and strike until it is gone.",
            RUN,
            { see: "A white flash with every hit." },
          ],
        ],
        "The dummy disappears with the tenth strike.",
        [
          [
            "The flash is not white.",
            "modulate multiplies the color. Values above 1 make it brighter than the picture.",
          ],
          [
            "It stays white forever.",
            "The line after await is missing or lies in the wrong block.",
          ],
        ],
        { panel: "Script editor" },
      ),
      q: quiz(
        "Why is a character safe for a moment after a hit?",
        "So that several hits at once do not take all the health",
        ["So that the picture can load", "Because Godot needs a pause"],
        "This is often called invincibility time. The player gets a chance to react.",
        3,
      ),
    },
  },

  "hitboxes-in-godot-5": {
    task: "Shoot an arrow",
    goal: "Make a hitbox that flies, hits and disappears.",
    why: "Arrows, bullets and fireballs are all the same thing: a hitbox with a speed.",
    result: "Arrows that take 10 and are gone after the hit.",
    pre,
    godot: godot(
      "Projectile",
      ["Script", "arrow.gd"],
      D + "getting_started/first_2d_game/index.html",
      [
        ["Press F6 and shoot.", RUN, { see: "The arrow hangs in the air." }],
        [
          "Open arrow.gd. It extends Hitbox, so it can already hit.",
          "FileSystem dock ▸ arrow.gd",
        ],
        [
          "Move it 700 pixels in a second.",
          "Script ▸ arrow.gd",
          gd(
            "const SPEED := 700.0\n\nfunc _physics_process(delta):\n\tposition.x += SPEED * delta",
          ),
        ],
        [
          "Let it disappear after a hit, or after two seconds. super() runs the _ready of Hitbox first.",
          "Script ▸ arrow.gd ▸ below SPEED",
          gd(lines(c.arrowSlow, 5, 9)),
        ],
        [
          "Press F6 and shoot twice.",
          RUN,
          { see: "The dummy goes to 80, and no arrow is left." },
        ],
      ],
      "The arrow disappears in the moment of the hit.",
      [
        [
          "The arrow flies through and does nothing.",
          "super() is missing. Without it, the arrow no longer listens for hurtboxes.",
        ],
        [
          "The game gets slower and slower.",
          "Arrows that miss are never deleted. Check the timer.",
        ],
      ],
      { panel: "Script editor" },
    ),
    q: quiz(
      "Why does the arrow delete itself after two seconds?",
      "Otherwise all arrows that miss would fly on forever",
      ["Arrows get tired", "Godot allows only ten arrows"],
      "Each forgotten arrow costs a little time in every step. A thousand of them are felt.",
    ),
    second: {
      task: "Aim for the head",
      goal: "Split the hurtbox into head and body, and let the head count twice.",
      why: "Weak points reward good aim. Many games live from this one decision.",
      result: "10 for the body and 20 for the head.",
      pre,
      godot: godot(
        "Head and body",
        ["Scene dock", "Dummy", "+", "Area2D"],
        AREAS,
        [
          [
            "Open hurtbox.gd. Add a factor and multiply the damage by it.",
            "Script ▸ hurtbox.gd",
            gd(lines(c.hurtboxFactor, 4, 8)),
          ],
          [
            "Select the Shape of the Hurtbox. Make it 40 by 60 and set Position Y to 20. This is the body.",
            inspector("Shape ▸ Size, and Transform ▸ Position"),
          ],
          [
            "Add a second Area2D to Dummy and name it Head. Give it a CollisionShape2D with a CircleShape2D: Radius 19, Position Y −28.",
            plus("Dummy"),
          ],
          [
            "Select Head. Drag hurtbox.gd onto Script and set Factor to 2.",
            inspector("Script and Factor"),
          ],
          [
            "In dummy.gd, listen to the head too.",
            "Script ▸ dummy.gd ▸ _ready",
            gd(lines(c.dummyParts, 7, 7)),
          ],
          [
            "Press F6. Shoot from the ground, then climb onto the box and shoot again.",
            RUN,
            { see: "First 90, then 70." },
          ],
        ],
        "The arrow from the box takes twice as much.",
        [
          [
            "One arrow takes 30.",
            "The two shapes overlap, and it hits both. Leave a small gap between them.",
          ],
          [
            "The head counts only once.",
            "Factor is still 1 at Head, or it was changed at Hurtbox.",
          ],
        ],
      ),
      q: quiz(
        "A dragon should take only half of the damage at its scales. What do you do?",
        "Give the hurtbox of the scales a factor of 0.5",
        ["Make the dragon larger", "Remove the hurtbox of the scales"],
        "The hitbox does not need to know about it. Each hurtbox answers for its own place.",
        3,
      ),
    },
  },

  "hitboxes-in-godot-6": {
    task: "Give the strike weight",
    goal: "Let the dummy fly back, and stop the time for a blink.",
    why: "The numbers are the same, but the feeling is another one. This is why some fights feel great.",
    result: "A dummy that flies away from the sword.",
    pre,
    godot: godot(
      "Knockback and hit stop",
      ["Script", "dummy.gd"],
      D + "classes/class_engine.html",
      [
        [
          "Open dummy.gd. The dummy is a CharacterBody2D now, and slows down by itself.",
          "FileSystem dock ▸ dummy.gd",
        ],
        [
          "In _on_hurt, change _from to from. It is the place of the blade.",
          "Script ▸ dummy.gd ▸ _on_hurt",
          gd("func _on_hurt(damage, from):"),
        ],
        [
          "Push it away from the blade, and a little up.",
          "Script ▸ dummy.gd ▸ end of _on_hurt",
          gd(lines(c.pushed, 16, 17)),
        ],
        [
          "Slow the time down for 0.08 seconds.",
          "Script ▸ dummy.gd ▸ end of _on_hurt",
          gd(lines(c.pushed, 18, 20)),
        ],
        [
          "Press F6, strike, follow the dummy and strike again.",
          RUN,
          { see: "A short stop, then the dummy flies back." },
        ],
      ],
      "The dummy always flies away from you, from both sides.",
      [
        [
          "The game stays slow.",
          "The timer has to ignore the slow time. This is the last true in create_timer.",
        ],
        [
          "The dummy flies towards the hero.",
          "The order is global_position.x − from.x, not the other way round.",
        ],
      ],
      { panel: "Script editor" },
    ),
    q: quiz(
      "What does a hit stop do?",
      "It freezes the game for a blink, so that a hit feels heavy",
      ["It ends the fight", "It protects the player from damage"],
      "Between 0.05 and 0.15 seconds is enough. Longer than that, it feels like a fault.",
    ),
    second: {
      task: "Put the hit into the animation",
      goal: "Switch the hitbox on and off with keys in the animation.",
      why: "The one who draws the swing also knows when it is dangerous. Then picture and hit always fit together.",
      result: "A swing with a wind-up, a dangerous part and a way back.",
      pre,
      godot: godot(
        "Animation keys",
        ["Animation panel", "Moves", "swing"],
        D + "tutorials/animation/introduction.html",
        [
          [
            "Press F6 and strike.",
            RUN,
            { see: "The sword swings through the dummy and never hits." },
          ],
          [
            "Select Moves, so that the Animation panel opens. Then select the Shape of the Hitbox.",
            "Scene dock ▸ Moves",
          ],
          [
            "At 0 seconds, click the key beside Disabled and press Create.",
            inspector("key beside Disabled"),
            { see: "A new track with one key." },
          ],
          [
            "Write 0.25 into the time field, switch Disabled off and click the key. Write 0.4, switch Disabled on and click the key again.",
            "Animation panel ▸ time field",
          ],
          [
            "Press F6 and strike twice.",
            RUN,
            { see: "Each strike takes 10, and only in the forward swing." },
          ],
        ],
        "The new track has three keys: on, off and on.",
        [
          [
            "There are no keys in the Inspector.",
            "They are only there while the Animation panel is open.",
          ],
          [
            "Godot says “Cannot insert key”.",
            "Choose an animation in the panel first. Here it is swing.",
          ],
        ],
      ),
      q: quiz(
        "Your artist makes the wind-up longer. What do you have to change in the script?",
        "Nothing, the keys move with the animation",
        ["The time in sword.gd", "The size of the hitbox"],
        "That is the strength of this way. The time is written at only one place.",
        3,
      ),
    },
  },

  "hitboxes-in-godot-7": {
    task: "Catch a fast arrow",
    goal: "Repair an arrow that is so fast that it jumps over its target.",
    why: "Every shooter meets this fault. It appears by chance, and is hard to find when you do not know it.",
    result: "An arrow that never misses, at any speed.",
    pre,
    godot: godot(
      "Tunneling and rays",
      ["Script", "arrow.gd"],
      D + "tutorials/physics/ray-casting.html",
      [
        [
          "Press F6 and shoot three times.",
          RUN,
          { see: "The dummy still has 100." },
        ],
        [
          "Open arrow.gd. The arrow moves 180 pixels in one step, and the dummy is only 40 wide. Delete everything below SPEED.",
          "Script ▸ arrow.gd",
        ],
        [
          "Send a ray along the way of this step, before the arrow moves.",
          "Script ▸ arrow.gd",
          gd(lines(c.arrowRay, 5, 9)),
        ],
        [
          "When the ray meets a hurtbox, it takes the damage. Otherwise the arrow flies on.",
          "Script ▸ arrow.gd",
          gd(lines(c.arrowRay, 10, 15)),
        ],
        ["Press F6 and shoot three times.", RUN, { see: "The dummy has 70." }],
      ],
      "Every shot counts, also when you double the speed.",
      [
        [
          "The ray hits nothing.",
          "Rays skip areas by default. collide_with_areas has to be true.",
        ],
        [
          "Each arrow counts twice.",
          "The arrow still listens for area_entered. Its _ready must not call super() here.",
        ],
      ],
      { panel: "Script editor" },
    ),
    q: quiz(
      "What is tunneling?",
      "A fast thing jumps over another between two steps",
      ["A thing gets stuck in a wall", "Two hitboxes hit at the same time"],
      "Physics only looks 60 times in a second. What lies between two places is never seen.",
    ),
    second: {
      task: "Do it in 3D",
      goal: "Give a robot a hurtbox for its body in a 3D scene.",
      why: "Hitboxes in 3D are the same idea with one more number. What you know works there, too.",
      result: "A robot that loses 10 at its body and 20 at its head.",
      pre: [
        "Godot 4.3 or newer, with the project of this task. You can download it above the steps",
      ],
      godot: godot(
        "Area3D",
        ["Scene dock", "Robot", "+", "Area3D"],
        D + "classes/class_area3d.html",
        [
          [
            "Press F6 and watch the balls.",
            RUN,
            { see: "They hit the head, but fly through the body." },
          ],
          [
            "Select Robot, add an Area3D and name it Hurtbox. Set Position Y to 0.95.",
            plus("Robot"),
          ],
          [
            "Add a CollisionShape3D named Shape, with a BoxShape3D of 1.1, 0.85 and 0.5.",
            plus("Hurtbox"),
          ],
          [
            "Select Hurtbox and drag hurtbox3d.gd onto Script.",
            inspector("Script"),
          ],
          [
            "Press F6 and watch again.",
            RUN,
            { see: "Now the balls stop at the body, too." },
          ],
        ],
        "The number falls by 10 and by 20 in turn.",
        [
          [
            "The balls still fly through.",
            "The box lies on the ground. Check Position Y of Hurtbox.",
          ],
          [
            "My character moves, and the boxes stay behind.",
            "Put them below a BoneAttachment3D, so they follow a bone of the skeleton.",
          ],
        ],
      ),
      q: quiz(
        "Why not use the exact shape of the robot?",
        "Simple boxes are much faster, and players see no difference",
        ["Godot has no other shapes", "Exact shapes are only for walls"],
        "Even large games use a dozen capsules and boxes for a whole human.",
        3,
      ),
    },
  },

  "hitboxes-in-godot-8": {
    task: "See the invisible",
    goal: "Show all shapes in the running game, and find a hitbox at the wrong place.",
    why: "Boxes are invisible, so faults with them look like magic. One switch ends the guessing.",
    result:
      "A repaired sword, and colors that tell hitboxes and hurtboxes apart.",
    pre,
    godot: godot(
      "Visible Collision Shapes",
      ["Debug", "Visible Collision Shapes"],
      D + "tutorials/scripting/debug/overview_of_debugging_tools.html",
      [
        [
          "Open Debug and switch Visible Collision Shapes on.",
          "Menu bar ▸ Debug",
        ],
        [
          "Press F6 and strike.",
          RUN,
          { see: "The hitbox flies through the air, far above the blade." },
        ],
        [
          "Select the Shape of the Hitbox and set Position to 0 and −44.",
          inspector("Transform ▸ Position"),
        ],
        ["Write ff3b3b99 into Debug Color, a red.", inspector("Debug Color")],
        [
          "Press F6 and strike again.",
          RUN,
          { see: "The red box meets the dummy, and 10 are gone." },
        ],
      ],
      "The red box lies on the blade during the whole strike.",
      [
        [
          "I see no shapes in the game.",
          "The switch works from the next start. Stop the game and press F6 again.",
        ],
        [
          "The box is grey.",
          "A grey box is disabled at the moment. This is right between two strikes.",
        ],
      ],
    ),
    q: quiz(
      "A strike sometimes does not hit. What do you do first?",
      "Show the collision shapes and look",
      ["Make all boxes twice as large", "Write the script again"],
      "In most cases a shape is at the wrong place, too small, or asleep at the wrong time.",
    ),
    second: {
      task: "Save time with many boxes",
      goal: "Measure 400 hurtboxes, and switch off what they do not need.",
      why: "Each area that looks for others costs time in each step. Most of them never have to look.",
      result: "The same game with clearly less physics time.",
      pre,
      godot: godot(
        "Monitoring",
        ["Inspector", "Monitoring"],
        D + "classes/class_area2d.html",
        [
          ["Press F6, wait three seconds and write down the time.", RUN],
          [
            "Double-click slime.tscn and select Hurtbox.",
            "FileSystem dock ▸ slime.tscn",
          ],
          [
            "Switch Monitoring off. A hurtbox does not look for others.",
            inspector("Monitoring"),
          ],
          [
            "In Mask, switch 1 off. Monitorable stays on, so that weapons still find it.",
            inspector("Collision ▸ Mask"),
          ],
          [
            "Save, go back to main and press F6.",
            RUN,
            { see: "The time is clearly shorter." },
          ],
        ],
        "The game looks the same, and the number is smaller.",
        [
          [
            "Weapons do not hit any more.",
            "Monitorable is off, too. This one has to stay on.",
          ],
          [
            "My number is another one.",
            "This is normal, it depends on the processor. Compare only on the same computer.",
          ],
        ],
        {
          notes:
            "In our recording the time went from about 1.1 to 0.9 milliseconds. The rest is mostly the movement of 400 nodes.",
        },
      ),
      q: quiz(
        "Which area needs Monitoring?",
        "The hitbox, because it looks for hurtboxes",
        ["The hurtbox, because it is hit", "Both, always"],
        "One side looks, and the other one only has to be found.",
        3,
      ),
    },
  },

  "hitboxes-in-godot-9": {
    task: "Be fair over the internet",
    goal: "Let a server check a shot against the picture that the player saw.",
    why: "Online, everyone sees the others a little late. Without help, good shots miss, and players leave.",
    result: "A server that says “hit” when your aim was right.",
    pre: [
      "Godot 4.3 or newer, with the project of this task. You can download it above the steps",
      "The course Multiplayer Basics helps, but is not needed. Here one computer plays both sides",
    ],
    godot: godot(
      "Lag compensation",
      ["Script", "main.gd"],
      D + "tutorials/networking/high_level_multiplayer.html",
      [
        [
          "Press F6 and shoot with Space. The green slime is what you see, the pale one is where the server has it.",
          RUN,
          {
            see: "The shot goes through the green slime, and the server says “miss”.",
          },
        ],
        [
          "Open main.gd. In each step, the server writes down the time and the place of the slime.",
          "Script ▸ main.gd",
          gd(lines(c.server("X"), 11, 11)),
        ],
        [
          "Read place_at. It finds the place at an earlier moment.",
          "Script ▸ main.gd",
          gd(lines(c.server("X"), 16, 20)),
        ],
        [
          "In shoot, ask for the place that the player saw.",
          "Script ▸ main.gd ▸ shoot",
          gd("\tvar slime: float = place_at(time - DELAY)"),
        ],
        ["Press F6 and shoot again.", RUN, { see: "The server says “hit”." }],
      ],
      "The answer is “hit”, wherever the slime is.",
      [
        [
          "I was hit although I was already behind the wall.",
          "This is the other side of it. Do not look back further than about 0.3 seconds.",
        ],
        [
          "Could the game of the player simply say that it has hit?",
          "Then a cheater says it every time. The server has to check it.",
        ],
      ],
      { panel: "Script editor" },
    ),
    q: quiz(
      "Who decides about a hit in an online game?",
      "The server",
      ["The player who shot", "The player who was hit"],
      "Players send what they do. The server looks back, checks it, and tells everyone the result.",
    ),
    second: {
      task: "Finish the fight",
      goal: "Give the slime a brain that walks, warns, strikes and rests.",
      why: "Now everything comes together: body, hurtbox, hitbox, layers, timing and damage.",
      result: "A small fight that you can win or lose.",
      pre,
      godot: godot(
        "Enemy attack",
        ["Script", "enemy.gd"],
        D + "tutorials/physics/using_character_body_2d.html",
        [
          [
            "Open enemy.gd. Write its values and what happens when it is hurt.",
            "Script ▸ enemy.gd",
            gd(lines(c.enemy, 3, 10) + "\n\n" + lines(c.enemy, 35, 39)),
          ],
          [
            "Let it walk to the hero, and attack when it is near.",
            "Script ▸ enemy.gd ▸ below _ready",
            gd(lines(c.enemy, 12, 19)),
          ],
          [
            "First the warning: it stands still and turns red.",
            "Script ▸ enemy.gd",
            gd(lines(c.enemy, 21, 26)),
          ],
          [
            "Then the strike with a leap, and a rest in which you can hit it.",
            "Script ▸ enemy.gd ▸ end of attack",
            gd(lines(c.enemy, 27, 33)),
          ],
          [
            "Press F6 and fight.",
            RUN,
            { see: "The slime turns red, leaps and takes 20 from you." },
          ],
        ],
        "You can win with five strikes when you use the rest of the slime.",
        [
          [
            "The slime never hurts me.",
            "Its hitbox needs the mask 2, and its shape has to wake up in the strike.",
          ],
          [
            "The fight is too hard.",
            "Make the warning longer. Half a second is short for new players.",
          ],
        ],
        { panel: "Script editor" },
      ),
      q: quiz(
        "What makes an enemy fair?",
        "A warning before each strike, and a rest after it",
        ["Little health", "That it never hits"],
        "The player has to see the strike coming, and get a chance to strike back.",
        3,
      ),
    },
  },
};

export default Object.fromEntries(
  Object.entries(course).map(([id, { second, ...lesson }]) => [
    id,
    {
      engines: ["godot"],
      ...lesson,
      second: { engines: ["godot"], ...second },
    },
  ]),
);
