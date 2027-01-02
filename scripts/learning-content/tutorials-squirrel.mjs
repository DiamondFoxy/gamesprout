// Tutorials: 2D Platformer in Godot. Shorthand is documented in common.mjs and kit.mjs.
// Every step was done in Godot 4.8 on 2 January 2027 and filmed (scripts/videos/godot).
// The videos show the same steps in the same order.
import { lessonsOf, quiz } from "./code-lessons.mjs";
import { CLASS, guide, kit, RUN, script, tree } from "./kit.mjs";
import * as c from "./squirrel.mjs";

const { code, task } = kit(
  c,
  "You know variables, functions and arrays, for example from GDScript for Beginners",
);
const BASICS = "tutorials/scripting/gdscript/gdscript_basics.html";
const BODY = "tutorials/physics/using_character_body_2d.html";

const tasks = [
  task(
    [
      "A level out of letters",
      "Build the ground from a text, and let the camera know its edges.",
      "A level is never right at the first time. If it is a text, you can move a rock in two seconds, and try again at once.",
      "An autumn forest with rocks and gaps.",
    ],
    guide(
      "build",
      ["Script", "level.gd", "build"],
      CLASS + "staticbody2d.html",
      [
        [
          "Select Level, and attach a script. Go through all letters, and ask what each of them means.",
          tree("Main", "Level"),
          code("1-s1", "level.gd", "for y in rows.size():", "add_ground"),
        ],
        [
          "Make one body for a whole row of ground.",
          script("level.gd", "add_ground"),
          code("1-s1", "level.gd", "func add_ground", "add_child(body)"),
        ],
        [
          "Attach a script to Main. Build the level, and set the edges of the camera.",
          script("main.gd", "set_edges"),
          code("1-s1", "main.gd", "func set_edges", "limit_bottom"),
        ],
        ["Run the scene, and look around.", RUN],
      ],
      "Change one row in levels.gd: write a bridge over the gap. How long did it take?",
      [
        [
          "The ground is seen, but nothing collides.",
          "The body needs a shape, and the shape needs a size.",
        ],
        [
          "The camera shows a grey border.",
          "limit_right is counted in pixels. Multiply the cells with CELL.",
        ],
      ],
    ),
    quiz(
      "Why is a whole row of ground one body, and not ten boxes?",
      "A figure could get stuck between two boxes",
      ["Ten boxes cannot be drawn", "So that the level looks longer"],
      "At the seams, the physics sometimes finds a small edge.",
      2,
    ),
  ),
  task(
    [
      "Run and jump",
      "Let the squirrel run softly, and jump as high as you hold.",
      "You will press these three keys ten thousand times. If they feel right, your game is half done.",
      "Nix on its way.",
    ],
    guide(
      "move_toward",
      ["Script", "nix.gd", "_physics_process"],
      BODY,
      [
        [
          "Select Nix, and attach a script. Bring the speed nearer to what the keys want.",
          tree("Main", "Nix"),
          code("1-s2", "nix.gd", "var way", "move_and_slide"),
        ],
        [
          "Jump from the floor, and cut the way up when Space is let go.",
          script("nix.gd", "_unhandled_input"),
          code("1-s2", "nix.gd", "func _unhandled_input", "-200.0"),
        ],
        [
          "In main.gd, begin again after a fall.",
          script("main.gd", "_process"),
          code("1-s2", "main.gd", "if $Nix.position.y >"),
        ],
        ["Run the scene, and play for a while.", RUN],
      ],
      "Write 600 for HURRY, and then 6000. One feels like ice, and the other like a robot. Which number is right for a squirrel?",
      [
        ["Nix slides for a long time.", "HURRY is too small. It also brakes."],
        ["It jumps in the air.", "Ask is_on_floor before you set the speed."],
      ],
    ),
    quiz(
      "Nix runs with 260, and loses 1800 in a second. How long does it need to stop?",
      "About 0.14 seconds",
      ["About 7 seconds", "It stops at once"],
      "260 by 1800. Short, but the eye sees it.",
      1,
    ),
  ),
  task(
    [
      "Branches",
      "Jump through a branch from below, and stand on it.",
      "With thin branches, a level gets a second and a third floor, and there is always more than one way.",
      "Up, and down again.",
    ],
    guide(
      "one_way_collision",
      ["Script", "level.gd", "add_ground"],
      CLASS + "collisionshape2d.html",
      [
        [
          "In level.gd, make thin bodies for =, which hold only from above. They lie on layer 2.",
          script("level.gd", "add_ground"),
          code(
            "2-s1",
            "level.gd",
            "shape.one_way_collision",
            "collision_layer = 2",
          ),
        ],
        [
          "In nix.gd, forget layer 2 for a moment when the arrow down is pressed.",
          script("nix.gd", "_unhandled_input"),
          code(
            "2-s1",
            "nix.gd",
            'if event.is_action_pressed("ui_down")',
            "(2, true)",
          ),
        ],
        ["Run the scene. Jump onto a branch, and fall through it.", RUN],
      ],
      "Write a ladder out of four branches, two cells apart. Can Nix climb it without letting go of Space?",
      [
        [
          "Nix falls through solid ground, too.",
          "Ground has to stay on layer 1.",
        ],
        [
          "Nix hangs halfway in the branch.",
          "0.2 seconds may be too short for a slow fall. Try 0.25.",
        ],
      ],
    ),
    quiz(
      "Why do branches have a layer of their own?",
      "So that they can be switched off without the ground",
      ["So that they are drawn in front", "Because they are thinner"],
      "The mask says what a body bumps into.",
      1,
    ),
  ),
  task(
    [
      "A raft",
      "Let a raft carry Nix over the wide gap.",
      "Something that moves asks for patience: not now, not now, now! This small wait is a whole adventure for beginners.",
      "A ride over the abyss.",
    ],
    guide(
      "AnimatableBody2D",
      ["Script", "level.gd", "add_rafts"],
      CLASS + "animatablebody2d.html",
      [
        [
          "Find wide gaps in the lowest row, and put a raft into each of them.",
          script("level.gd", "add_rafts"),
          code("2-s2", "level.gd", "func add_rafts", "continue"),
        ],
        [
          "Move it to and fro with a tween that runs with the physics.",
          script("level.gd", "add_rafts"),
          code("2-s2", "level.gd", "var ride", "body.position, 1.6"),
        ],
        ["Run the scene, and ride.", RUN],
      ],
      "Let a raft go up and down, and not to the side. Which two numbers do you change?",
      [
        [
          "The raft slides away below Nix.",
          "Use an AnimatableBody2D, and let the tween run with the physics.",
        ],
        [
          "Error: Infinite loop detected, when a new level is built.",
          "Make the tween with body.create_tween(). Then it ends together with the raft.",
        ],
      ],
      "We had this second mistake ourselves. It only came when the level was built anew.",
    ),
    quiz(
      "What is the difference between a StaticBody2D and an AnimatableBody2D?",
      "The second one carries what stands on it when it moves",
      ["The first one cannot be seen", "The second one needs no shape"],
      "Ground stands still, and a raft takes you along.",
      1,
    ),
  ),
  task(
    [
      "Nuts",
      "Put nuts into the level, and count them.",
      "A nut is never only a nut. It says: come here, jump now, look up there. With nuts, you talk to the player.",
      "3 / 11",
    ],
    guide(
      "add_area",
      ["Script", "level.gd", "add_area"],
      CLASS + "area2d.html",
      [
        [
          "In level.gd, write add_area. It makes a shape and a picture, and tells when Nix touches it.",
          script("level.gd", "add_area"),
          code("3-s1", "level.gd", "func add_area", "return thing"),
        ],
        [
          "In main.gd, count the nut, and remove it.",
          script("main.gd", "touch"),
          code("3-s1", "main.gd", "func touch", "queue_free"),
        ],
        ["Run the scene, and gather some.", RUN],
      ],
      "Put three nuts so that they show the curve of a good jump. Did players follow them?",
      [
        ["The ground sets the signal off.", "Ask whether the body is Nix."],
        [
          "The number of all nuts is 0.",
          "Count them after the level was built.",
        ],
      ],
    ),
    quiz(
      "You want to show players a secret way. What is the kindest hint?",
      "One nut that can just be seen from the path",
      ["A text that says: look here", "An arrow on the whole screen"],
      "Who finds it feels clever.",
      1,
    ),
  ),
  task(
    [
      "Boing",
      "Throw Nix high up with a spring.",
      "A spring is a present: for one second, you are much stronger than you are. And then you see the level from above.",
      "On top of the rock.",
    ],
    guide(
      "SPRING",
      ["Script", "main.gd", "touch"],
      BODY,
      [
        [
          "In nix.gd, write down how strong it is. In level.gd, build one for each s.",
          script("nix.gd", "SPRING"),
          code("3-s2", "nix.gd", "const SPRING"),
        ],
        [
          "In main.gd, set the speed, and press the spring flat for a moment.",
          script("main.gd", "touch"),
          code("3-s2", "main.gd", '"spring":', "0.3)"),
        ],
        ["Run the scene, and jump onto the spring.", RUN],
      ],
      "How high does it throw you? Work it out: speed times speed, divided by two times gravity.",
      [
        [
          "Nix jumps only a little.",
          "The speed is cut when Space is let go. The spring should not care: ask for the key only after your own jump.",
        ],
        [
          "The spring works only from above, but I walk into it.",
          "Decide: a soft spring works always, and a strict one asks whether Nix falls.",
        ],
      ],
    ),
    quiz(
      "The spring throws with 980, and gravity is 1500. How high is this, with v * v / (2 * g)?",
      "About 320 pixels",
      ["About 980 pixels", "About 100 pixels"],
      "960,400 by 3,000. Almost six cells.",
      1,
    ),
  ),
  task(
    [
      "Up the vine",
      "Climb, and stop where you want.",
      "After running and jumping, climbing is quiet. You can look down, and choose where to let go.",
      "Hand over hand.",
    ],
    guide(
      "vine",
      ["Script", "nix.gd", "vine"],
      CLASS + "area2d.html",
      [
        [
          "In nix.gd, switch gravity off on a vine, and move with the arrows up and down.",
          script("nix.gd", "_physics_process"),
          code("4-s1", "nix.gd", "var climb", "return"),
        ],
        [
          "In main.gd, count how many pieces Nix touches.",
          script("main.gd", "enter"),
          code("4-s1", "main.gd", "func enter", "vine -= 1"),
        ],
        ["Run the scene, and climb onto the rock.", RUN],
      ],
      "Let Nix slide down quickly when no key is pressed. Is this better for children, or for experts?",
      [
        [
          "Nix falls in the middle of the vine.",
          "With true and false, leaving one piece switches it off, although the next one is touched. Count them.",
        ],
        [
          "Jumping off does not work.",
          "Right after the jump, Nix still touches the vine. Let it go while the speed is high.",
        ],
      ],
    ),
    quiz(
      "Nix touches two pieces, and leaves one of them. What is vine now?",
      "1",
      ["0", "2"],
      "Above 0 still means: on the vine.",
      1,
    ),
  ),
  task(
    [
      "Splash",
      "Let Nix sink slowly, and swim with Space.",
      "Water changes the rules for a moment, and everybody knows them already. Nobody needs an explanation for a pond.",
      "Stroke by stroke.",
    ],
    guide(
      "wet",
      ["Script", "nix.gd", "wet"],
      BODY,
      [
        [
          "In nix.gd, bring the speed softly to 60 in water. Each press on Space is a stroke.",
          script("nix.gd", "_physics_process"),
          code("4-s2", "nix.gd", "if wet > 0:", "GRAVITY * delta"),
        ],
        [
          "In level.gd, build water, and in main.gd, count it like vines.",
          script("main.gd", "enter"),
          code("4-s2", "main.gd", "func enter", "- 1, 0)"),
        ],
        ["Run the scene, and swim through the pond.", RUN],
      ],
      "Add some bubbles at each stroke. Which node do you know for it?",
      [
        [
          "Nix cannot get out of the water.",
          "The last stroke has to lift it above the edge. Make the stroke a little stronger.",
        ],
        [
          "Nix falls through the bottom.",
          "Water holds nobody. It needs ground below it.",
        ],
      ],
    ),
    quiz(
      "Why does Nix not stop at once when it falls into the water?",
      "move_toward changes the speed little by little",
      ["Water has no shape", "The stroke is too weak"],
      "So you see it dive in, and then slow down.",
      1,
    ),
  ),
  task(
    [
      "A beetle on its round",
      "Let a beetle walk, and turn at walls and edges.",
      "It does not think, and it does not hunt. But it has a rhythm, and you have to find your moment.",
      "To and fro.",
    ],
    guide(
      "at",
      ["Script", "beetle.gd", "_process"],
      CLASS + "area2d.html",
      [
        [
          "Open beetle.gd. Look one step ahead: a wall, or no ground? Then turn around.",
          script("beetle.gd", "_process"),
          code("5-s1", "beetle.gd", "position.x += speed", "scale.x"),
        ],
        [
          "In level.gd, build one for each b, and give it the level.",
          script("level.gd", "add_beetle"),
          code("5-s1", "level.gd", "func add_beetle", "beetle.level"),
        ],
        ["Run the scene, and watch it.", RUN],
      ],
      "Write a second kind that does not look for edges, and falls. Where would it be funny?",
      [
        [
          "The beetle trembles on one spot.",
          "It turns in each step. Look ahead in the direction of the new speed.",
        ],
        [
          "It walks in the air.",
          "Ask for the cell below, and not for the one beside it.",
        ],
      ],
    ),
    quiz(
      "How does the beetle know where the ground ends?",
      "It looks into the letters of the level",
      ["It falls down, and comes back", "Somebody has written down two places"],
      "So it works in each level that you write.",
      3,
    ),
  ),
  task(
    [
      "From above",
      "Win against a beetle by landing on it.",
      "The same touch can be a victory or a mistake. It only depends on where you come from, and this is easy to understand and hard to do.",
      "Hop!",
    ],
    guide(
      "velocity.y",
      ["Script", "main.gd", "touch"],
      BASICS,
      [
        [
          "Ask two things: does Nix fall, and is it higher than the beetle?",
          script("main.gd", "touch"),
          code("5-s2", "main.gd", '"beetle":', "$Level.start"),
        ],
        [
          "Let Nix bounce up afterwards. This feels good, and protects it from the next beetle.",
          script("main.gd", "touch"),
          code("5-s2", "main.gd", "$Nix.velocity.y = -420.0"),
        ],
        ["Run the scene. Try it from the side, and from above.", RUN],
      ],
      "Make the bounce higher while Space is held. What new ways does this open?",
      [
        [
          "I was above, and still lost.",
          "Be generous: 10 pixels are enough to count as above.",
        ],
        [
          "Nix wins by standing beside it.",
          "On the floor, velocity.y is 0. Ask for more than 0.",
        ],
      ],
    ),
    quiz(
      "A player hits the beetle exactly at its upper edge. How should you decide?",
      "For the player",
      ["Against the player", "By chance"],
      "In doubt, be kind. Nobody complains about luck.",
      1,
    ),
  ),
  task(
    [
      "Three hearts",
      "Forgive two mistakes, and give a moment of safety after each one.",
      "With one life, people stop trying things. With three hearts, they jump where they are not sure, and this is where the fun is.",
      "Two hearts left.",
    ],
    guide(
      "hurt",
      ["Script", "nix.gd", "hurt"],
      BASICS,
      [
        [
          "In nix.gd, throw Nix away from the beetle, and let it blink.",
          script("nix.gd", "hurt"),
          code("6-s1", "nix.gd", "func hurt", "-320.0)"),
        ],
        [
          "In main.gd, take a heart for a hit, and for a fall.",
          script("main.gd", "lose_heart"),
          code("6-s1", "main.gd", "func lose_heart", "show_all"),
        ],
        ["Run the scene, and walk into the beetle.", RUN],
      ],
      "Put a heart into the level that can be found. Where is it most welcome?",
      [
        [
          "All hearts are gone at once.",
          "safe is missing. Ask for it before you take a heart.",
        ],
        [
          "Nix is thrown into the beetle.",
          "signf of the difference gives the direction away from it.",
        ],
      ],
    ),
    quiz(
      "Nix stands at 300, and the beetle at 340. In which direction is Nix thrown?",
      "To the left",
      ["To the right", "Only upwards"],
      "300 - 340 is below 0.",
      1,
    ),
  ),
  task(
    [
      "Signs on the way",
      "Come back at the last sign, and not at the beginning.",
      "Doing something difficult again is practice. Doing something easy again, only to get there, is punishment.",
      "A sign that shines.",
    ],
    guide(
      "home",
      ["Script", "main.gd", "home"],
      BASICS,
      [
        [
          "Remember the place of the last sign in home, and let it shine.",
          script("main.gd", "touch"),
          code("6-s2", "main.gd", '"sign":', "modulate"),
        ],
        [
          "After a fall, put Nix there, without any speed.",
          script("main.gd", "_process"),
          code("6-s2", "main.gd", "$Nix.position = home", "Vector2.ZERO"),
        ],
        ["Run the scene. Pass a sign, and fall.", RUN],
      ],
      "Where do your players lose most often? Put a sign right before it, and watch them again.",
      [
        [
          "Nix falls again right after it has come back.",
          "Its speed is still there. Set it to zero.",
        ],
        [
          "Going back to an old sign takes progress away.",
          "Take a new place only when it is further to the right.",
        ],
      ],
    ),
    quiz(
      "Where is the best place for a sign?",
      "Right before something difficult",
      ["Right after something difficult, and nowhere else", "Every ten cells"],
      "So each new try begins with the interesting part.",
      1,
    ),
  ),
  task(
    [
      "Up the wall",
      "Slide along walls, and push away from them.",
      "A wall was the end of the way. Now it is a ladder, and the whole level looks different.",
      "Push, back, push, back.",
    ],
    guide(
      "get_wall_normal",
      ["Script", "nix.gd", "_unhandled_input"],
      CLASS + "characterbody2d.html",
      [
        [
          "Let Nix slide slowly when it holds on to a wall.",
          script("nix.gd", "_physics_process"),
          code(
            "7-s1",
            "nix.gd",
            "if is_on_wall_only() and velocity.y",
            "slides down",
          ),
        ],
        [
          "With Space, push it away and up. The normal points away from the wall.",
          script("nix.gd", "_unhandled_input"),
          code("7-s1", "nix.gd", "elif is_on_wall_only", "velocity = Vector2"),
        ],
        ["Run the scene, and climb the wall.", RUN],
      ],
      "With these numbers, one wall is enough to get up. How strong must the push be, so that you need two walls?",
      [
        [
          "Nix sticks to the wall without a key.",
          "Ask whether the player pushes against it.",
        ],
        [
          "It jumps straight up.",
          "Set both parts of the speed, and not only y.",
        ],
      ],
    ),
    quiz(
      "Nix touches a wall on its right side. Where does the normal point?",
      "To the left",
      ["To the right", "Up"],
      "A normal always points away from the surface.",
      1,
    ),
  ),
  task(
    [
      "A flying squirrel",
      "Glide while Space is held.",
      "Each good platformer has one thing that is only its own. For Nix, this is flying, and it needs no key that you do not have already.",
      "A long way down, and a longer way ahead.",
    ],
    guide(
      "Glide",
      ["Script", "nix.gd", "_physics_process"],
      BODY,
      [
        [
          "While Nix falls and Space is held, do not let it get faster than 110.",
          script("nix.gd", "_physics_process"),
          code("7-s2", "nix.gd", "if velocity.y > 110.0", "glides"),
        ],
        [
          "Show the picture with open arms.",
          script("nix.gd", "show_picture"),
          code("7-s2", "nix.gd", "func show_picture", "nix-fly"),
        ],
        ["Run the scene, and fly from the wall.", RUN],
      ],
      "Write a gap of ten cells, and a rock before it. How high must the rock be?",
      [
        [
          "Nix never comes down.",
          "110 is still a fall. With 0, it would hang in the air.",
        ],
        [
          "All gaps are easy now.",
          "This is the price. Make new ones that need gliding, and give nuts to those who do it well.",
        ],
      ],
    ),
    quiz(
      "Nix glides down 220 pixels, with 110 in a second, and moves 260 to the side. How far does it get?",
      "520 pixels",
      ["260 pixels", "220 pixels"],
      "Two seconds, and 260 in each of them.",
      1,
    ),
  ),
  task(
    [
      "The old oak",
      "Reach the goal, and go on to the next level.",
      "Three levels are a journey: in the first one you learn, in the second you use it, and in the third you show it.",
      "7 of 11 nuts. Go on!",
    ],
    guide(
      "begin",
      ["Script", "main.gd", "begin"],
      BASICS,
      [
        [
          "Write begin. It sets everything back, and builds the level with this number.",
          script("main.gd", "begin"),
          code("8-s1", "main.gd", "func begin", "set_edges"),
        ],
        [
          "When Nix reaches the oak, show the result. Enter goes on.",
          script("main.gd", "finish"),
          code("8-s1", "main.gd", "func finish", "set_physics_process(false)"),
        ],
        ["Run the scene, and play all three levels.", RUN],
      ],
      "Write a fourth level in which each skill is used once. Then take away what nobody enjoyed.",
      [
        [
          "The new level has two squirrels' worth of nuts.",
          "queue_free removes the old ones a little later. Count the letters, and not the nodes.",
        ],
        [
          "Nix can run past the goal.",
          "Keep it inside of the level with clampf.",
        ],
      ],
      "We let a program play all three levels. At first, it ran past the oak and out of the forest, fell through a pond without a floor, and got stuck below a ledge. After our repairs, it reached each oak without losing a heart.",
    ),
    quiz(
      "What should the first level of a game do?",
      "Teach one thing after the other, without danger",
      ["Show the hardest place at once", "Explain all keys in a long text"],
      "Who has learned to jump over a small gap will try a large one.",
      1,
    ),
  ),
  task(
    [
      "Three stars",
      "Measure the time, and give up to three stars.",
      "Some want to see the end, some want all nuts, and some want to be fast. With three stars, all of them find their own game.",
      "★★★ 27.4 seconds, your best!",
    ],
    guide(
      "stars",
      ["Script", "main.gd", "finish"],
      "tutorials/io/saving_games.html",
      [
        [
          "Count one star for the oak, one for all nuts, and one for a good time.",
          script("main.gd", "finish"),
          code("8-s2", "main.gd", "var stars"),
        ],
        [
          "Keep the best time of each level in a file.",
          script("main.gd", "finish"),
          code("8-s2", "main.gd", "var key := str(number)", "store_string"),
        ],
        ["Run the scene, and get three stars.", RUN],
      ],
      "Is 30 seconds right for each level? Write your own time into levels.gd, and add a third to it.",
      [
        [
          "After loading, no time is found.",
          "JSON turns numbers into texts when they are keys. Use str for both.",
        ],
        [
          "The clock goes on behind the result.",
          "Return early while End is visible.",
        ],
      ],
    ),
    quiz(
      "Somebody needs four minutes, and finds six nuts. How many stars do they get?",
      "One",
      ["None", "Two"],
      "Reaching the oak is always worth something.",
      1,
    ),
  ),
];

export default lessonsOf("2d-platformer-in-godot", tasks);
