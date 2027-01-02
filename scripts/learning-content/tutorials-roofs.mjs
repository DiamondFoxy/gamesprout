// Tutorials: Endless Runner in Godot. Shorthand is documented in common.mjs and kit.mjs.
// Every step was done in Godot 4.8 on 2 January 2027 and filmed (scripts/videos/godot).
// The videos show the same steps in the same order.
import { lessonsOf, quiz } from "./code-lessons.mjs";
import { CLASS, guide, kit, RUN, script, tree } from "./kit.mjs";
import * as c from "./roofs.mjs";

const { code, task } = kit(
  c,
  "You know variables, functions and arrays, for example from GDScript for Beginners",
);
const BASICS = "tutorials/scripting/gdscript/gdscript_basics.html";

const tasks = [
  task(
    [
      "A cat that never stops",
      "Let the cat run by itself, with a camera that looks ahead.",
      "When running needs no key, everything else gets simple. One thumb is enough, and the game is understood in a second.",
      "A cat above the town at sunset.",
    ],
    guide(
      "velocity.x",
      ["Script", "cat.gd", "_physics_process"],
      "tutorials/physics/using_character_body_2d.html",
      [
        ["Select Cat, and attach a script.", tree("Main", "Cat")],
        [
          "Give it a speed to the right. The picture changes each 50 pixels.",
          script("cat.gd", "_physics_process"),
          code("1-s1", "cat.gd", "velocity.x", "$Picture.texture"),
        ],
        [
          "Put the camera in front of the cat, at a fixed height.",
          script("cat.gd", "_physics_process"),
          code("1-s1", "cat.gd", "$Camera.global_position"),
        ],
        ["Run the scene.", RUN],
      ],
      "Put the camera behind the cat, and then far ahead. When do you feel safe?",
      [
        [
          "The picture jumps up and down later on.",
          "The camera follows the height of the cat, too. Keep y at a fixed number.",
        ],
        [
          "The legs slide over the roof.",
          "Change the picture with the way, and not with the time.",
        ],
      ],
      "You see no roofs in the editor. roof.gd draws them, and it runs only in the game.",
    ),
    quiz(
      "Why is the cat on the left side of the picture?",
      "Players need to see what comes",
      ["There is more room for its tail", "Cameras always look to the right"],
      "What is ahead decides, and what is behind is over.",
      1,
    ),
  ),
  task(
    [
      "One key",
      "Add gravity and a jump.",
      "The whole game hangs on this jump. If it feels good, people play on. If not, nothing else helps.",
      "Over the gap, and on.",
    ],
    guide(
      "JUMP",
      ["Script", "cat.gd", "JUMP"],
      "tutorials/physics/using_character_body_2d.html",
      [
        [
          "Add gravity to the speed in each step, and begin again after a fall.",
          script("cat.gd", "_physics_process"),
          code("1-s2", "cat.gd", "velocity.y += GRAVITY"),
        ],
        [
          "Space pushes the cat up, when it stands on something.",
          script("cat.gd", "_unhandled_input"),
          code("1-s2", "cat.gd", "func _unhandled_input", "velocity.y = JUMP"),
        ],
        ["Run the scene, and jump over two gaps.", RUN],
      ],
      "Write 900 for GRAVITY and -510 for JUMP. The cat jumps as high as before. What is different?",
      [
        ["The cat can jump in the air.", "Ask is_on_floor first."],
        [
          "The jump feels like on the moon.",
          "Both numbers are too small. Make both larger.",
        ],
      ],
    ),
    quiz(
      "JUMP is -720, and GRAVITY 1800. How long does a jump last, until the cat is as high as before?",
      "0.8 seconds",
      ["0.4 seconds", "2.5 seconds"],
      "720 by 1800 is 0.4 for the way up, and the way down takes as long.",
      1,
    ),
  ),
  task(
    [
      "A town without end",
      "Build roofs while the cat runs.",
      "No map is endless. But a machine that always builds the next piece just in time looks endless to everybody.",
      "Roof after roof after roof.",
    ],
    guide(
      "add_roof",
      ["Script", "world.gd", "add_roof"],
      CLASS + "packedscene.html",
      [
        [
          "Select World, and attach a script. As long as the end is near, add another roof.",
          script("world.gd", "_process"),
          code("2-s1", "world.gd", "func _process", "add_roof()"),
        ],
        [
          "Make a roof out of the scene, give it a place and a width, and remember its end.",
          script("world.gd", "add_roof"),
          code("2-s1", "world.gd", "func add_roof", "next = place"),
        ],
        [
          "Run the scene.",
          RUN,
          { see: "Some gaps are too wide. This comes next." },
        ],
      ],
      "Write 400 instead of 1400. What does the player see?",
      [
        [
          "All roofs have the same width.",
          "Set width before add_child, because _ready reads it.",
        ],
        [
          "The game stands still.",
          "next has to move on in add_roof. Otherwise, while never ends.",
        ],
      ],
    ),
    quiz(
      "Why is it while, and not if?",
      "Several short roofs may be needed at once",
      ["while is faster than if", "So that the town never ends"],
      "It builds until the end is far enough away.",
      2,
    ),
  ),
  task(
    [
      "Fair chance",
      "Measure gaps in seconds, and remove what is behind.",
      "“I could not do anything!” This sentence ends a game for ever. Chance may be hard, but never impossible.",
      "Each gap can be jumped.",
    ],
    guide(
      "randf_range",
      ["Script", "world.gd", "add_roof"],
      "tutorials/math/random_number_generation.html",
      [
        [
          "Work out the gap from the speed. Half a second is the widest one.",
          script("world.gd", "add_roof"),
          code("2-s2", "world.gd", "var speed", "roof.width"),
        ],
        [
          "Remove what is far behind the cat.",
          script("world.gd", "_process"),
          code("2-s2", "world.gd", "for thing in get_children", "queue_free"),
        ],
        ["Run the scene, and run for a while.", RUN],
      ],
      "Write 0.7 instead of 0.5. Can you still do it? What if the next roof is higher?",
      [
        [
          "Roofs disappear below the cat.",
          "Look at the right end of a roof, and not only at its place.",
        ],
        [
          "The roofs climb out of the picture.",
          "clampf keeps the height between 300 and 450.",
        ],
      ],
      "We let a program run through six different towns, each for more than 800 meters. It did not lose a life. So every gap can be done.",
    ),
    quiz(
      "The cat gets twice as fast. How wide may the widest gap be now?",
      "Twice as wide, because it flies twice as far",
      ["As wide as before", "Half as wide, because it is harder"],
      "The time in the air stays the same.",
      1,
    ),
  ),
  task(
    [
      "High and low",
      "Let a short press make a small jump.",
      "With one key, players have only one more thing to play with: how long. This turns a button into an instrument.",
      "A hop, and a leap.",
    ],
    guide(
      "is_action_released",
      ["Script", "cat.gd", "_unhandled_input"],
      "tutorials/inputs/inputevent.html",
      [
        [
          "When Space is let go on the way up, cut the speed.",
          script("cat.gd", "_unhandled_input"),
          code("3-s1", "cat.gd", "if event.is_action_released", "SHORT"),
        ],
        [
          "SHORT leaves a small rest, so that the curve stays round.",
          script("cat.gd", "SHORT"),
          code("3-s1", "cat.gd", "const SHORT"),
        ],
        ["Run the scene. Tap, and then hold.", RUN],
      ],
      "Set SHORT to 0. Look closely at the highest point. What is wrong with it?",
      [
        [
          "Letting go makes the cat fly up.",
          "Ask velocity.y < SHORT. Up is negative, so -700 is smaller than -250.",
        ],
        [
          "There is no difference.",
          "Very long presses are all the same. Try a real tap.",
        ],
      ],
    ),
    quiz(
      "Space is let go while the cat falls. What happens?",
      "Nothing",
      ["It falls faster", "It jumps again"],
      "On the way down, the speed is above 0, and not below SHORT.",
      2,
    ),
  ),
  task(
    [
      "Forgive a little",
      "Accept presses that come a moment too late or too early.",
      "Eyes and fingers are slow. Players press when they see the edge, and then the cat is over it already. A tenth of a second of patience makes them feel skilled.",
      "“It does what I want.”",
    ],
    guide(
      "COYOTE",
      ["Script", "cat.gd", "COYOTE"],
      BASICS,
      [
        [
          "ground counts down after the cat has left a roof, and wish after Space.",
          script("cat.gd", "_physics_process"),
          code("3-s2", "cat.gd", "ground = COYOTE", "wish -= delta"),
        ],
        [
          "Jump when both are still there, and then empty both.",
          script("cat.gd", "_physics_process"),
          code("3-s2", "cat.gd", "if wish > 0.0", "ground = 0.0"),
        ],
        ["Run the scene. Press a little too late on purpose.", RUN],
      ],
      "Set both to 0, and play for a minute. Then set them back. Can a friend feel the difference without knowing?",
      [
        ["The cat jumps two times.", "Set both numbers to 0 after a jump."],
        [
          "It jumps from the middle of the air.",
          "COYOTE is too large. A tenth of a second is enough.",
        ],
      ],
    ),
    quiz(
      "Somebody presses Space 0.08 seconds before landing. What happens?",
      "The cat jumps as soon as it lands",
      ["Nothing, because it was in the air", "It jumps in the air at once"],
      "wish is still above 0 when the cat touches the roof.",
      1,
    ),
  ),
  task(
    [
      "Depth",
      "Move three layers with different speeds.",
      "Flat pictures get deep when they move differently. It costs almost nothing, and makes the town ten times larger.",
      "A town behind the town.",
    ],
    guide(
      "Parallax2D",
      ["Script", "sky.gd", "_ready"],
      "tutorials/2d/2d_parallax.html",
      [
        [
          "Select Sky, and attach a script. Write down three speeds: the sky, the far town and the near town.",
          script("sky.gd", "SPEEDS"),
          code("4-s1", "sky.gd", "const SPEEDS"),
        ],
        [
          "Give each layer its speed, and repeat its picture.",
          script("sky.gd", "_ready"),
          code("4-s1", "sky.gd", "func _ready", "repeat_times"),
        ],
        ["Run the scene.", RUN],
      ],
      "Set the near town to 1.5. Where is it now, in front of the cat or behind?",
      [
        [
          "There is a hole between two pictures.",
          "repeat_size has to be as wide as the picture.",
        ],
        ["The layers lie in front of the cat.", "Give Sky a z_index below 0."],
      ],
    ),
    quiz(
      "Which speed fits to a mountain far away?",
      "0.05",
      ["0.5", "1"],
      "The further away, the slower it seems to move.",
      1,
    ),
  ),
  task(
    [
      "Faster and faster",
      "Count the meters, and let the speed grow with them.",
      "A game that never ends needs something that grows. Here it is the speed, until one day it is too much.",
      "600 m.",
    ],
    guide(
      "speed_at",
      ["Script", "world.gd", "speed_at"],
      BASICS,
      [
        [
          "Attach a script to Main, and count the meters.",
          script("main.gd", "meters"),
          code("4-s2", "main.gd", "func meters", "return"),
        ],
        [
          "In world.gd, write speed_at. It gives the speed for each place. The cat asks it, too.",
          script("world.gd", "speed_at"),
          code("4-s2", "world.gd", "static func speed_at", "return"),
        ],
        ["Run the scene, and see how far you get.", RUN],
      ],
      "Draw the speed from 0 to 2,000 meters on paper. Where does it stop growing?",
      [
        [
          "Gaps get too wide when the cat is slow.",
          "Town and cat have to use the same function.",
        ],
        ["It gets too fast to see anything.", "minf holds the speed at 620."],
      ],
    ),
    quiz(
      "Why does the speed depend on the place, and not on the time?",
      "The town is built ahead, and must know the speed there",
      [
        "Time cannot be measured while running",
        "So that waiting makes it slower",
      ],
      "A roof at 600 meters is built for the speed at 600 meters.",
      1,
    ),
  ),
  task(
    [
      "Chimneys",
      "Put chimneys onto roofs, and give the cat three lives.",
      "Gaps ask: when do you jump? Chimneys ask: how far? Together, they make you think.",
      "Ouch. Two lives left.",
    ],
    guide(
      "add_thing",
      ["Script", "world.gd", "add_thing"],
      CLASS + "area2d.html",
      [
        [
          "In world.gd, write add_thing. It makes an area with a picture and a shape.",
          script("world.gd", "add_thing"),
          code("5-s1", "world.gd", "func add_thing", "add_child(thing)"),
        ],
        [
          "In main.gd, take a life. In cat.gd, blink, and be safe for a moment.",
          script("main.gd", "hurt"),
          code("5-s1", "main.gd", "func hurt", "safe"),
        ],
        ["Run the scene.", RUN],
      ],
      "What would change if a chimney stopped the cat, like a wall? Try to imagine the next three seconds.",
      [
        [
          "One chimney takes all three lives.",
          "safe is missing. Ask for it before hurt.",
        ],
        [
          "A roof sets the signal off, too.",
          "Areas find every body. Ask whether it is a CharacterBody2D.",
        ],
      ],
    ),
    quiz(
      "Why does the cat blink after a bump?",
      "It shows that nothing can hurt it for a moment",
      ["It is tired", "The picture is loaded again"],
      "Players understand this sign from many games.",
      2,
    ),
  ),
  task(
    [
      "Fish that teach",
      "Hang fish over each gap, on the curve of a good jump.",
      "Fish are a reward, and a teacher. Who follows them lands safely, and has learned to jump without reading a word.",
      "Four fish, one perfect curve.",
    ],
    guide(
      "The curve",
      ["Script", "world.gd", "add_roof"],
      "tutorials/math/vector_math.html",
      [
        [
          "In world.gd, work out where the cat would be after 0.16, 0.32, 0.48 and 0.64 seconds.",
          script("world.gd", "add_roof"),
          code("5-s2", "world.gd", "# Fish show", '"fish"'),
        ],
        [
          "Make the shape larger than the picture, and remove a fish that was taken. Main counts them.",
          script("world.gd", "add_thing"),
          code("5-s2", "world.gd", 'if kind != "chimney"', "queue_free"),
        ],
        ["Run the scene, and follow the fish.", RUN],
      ],
      "Put one fish so that only a short jump reaches it. Who would risk it?",
      [
        [
          "The fish hang below the roofs.",
          "Up is negative. Take the height away from y.",
        ],
        [
          "The curve is too flat later on.",
          "Use the speed at this place, and not a fixed number.",
        ],
      ],
    ),
    quiz(
      "720 * time - 900 * time * time. How high is this after 0.4 seconds?",
      "144 pixels",
      ["288 pixels", "0 pixels"],
      "288 minus 144. This is the highest point of the jump.",
      2,
    ),
  ),
  task(
    [
      "Nine lives, or three",
      "Put the cat back after a fall, and end the run after the third mistake.",
      "One mistake after five minutes, and everything is gone? Some love this. Most close the game. Three lives are a good middle.",
      "“312 m, 64 fish. Enter: once more”",
    ],
    guide(
      "fall",
      ["Script", "main.gd", "fall"],
      "tutorials/scripting/pausing_games.html",
      [
        [
          "In main.gd, look for the next roof, and put the cat above it. In cat.gd, send fell.",
          script("main.gd", "fall"),
          code("6-s1", "main.gd", "func fall", "return"),
        ],
        [
          "After the last life, show the end and stop everything. Look at end.gd, which waits for Enter.",
          script("main.gd", "finish"),
          code("6-s1", "main.gd", "func finish", "paused = true"),
        ],
        ["Run the scene, and do not jump.", RUN],
      ],
      "Measure the time from the last mistake to the next start. It should be less than two seconds.",
      [
        [
          "Enter does nothing at the end.",
          "While the game is paused, only nodes with the process mode Always get keys.",
        ],
        [
          "A fall costs two lives.",
          "The cat has to be moved at once, so that it is no longer below 700.",
        ],
      ],
    ),
    quiz(
      "Why is the label End not paused with the rest?",
      "Somebody has to wait for Enter",
      ["Labels can never be paused", "So that the text can move"],
      "Its process mode is Always.",
      1,
    ),
  ),
  task(
    [
      "Dust and trembling",
      "Let landing and bumping be felt.",
      "Nobody will say: what good dust! They will say that it feels good. Small answers to each event make the difference.",
      "A soft landing.",
    ],
    guide(
      "land",
      ["Script", "cat.gd", "land"],
      CLASS + "cpuparticles2d.html",
      [
        [
          "In cat.gd, notice the landing, and answer with dust and a flat cat.",
          script("cat.gd", "land"),
          code("6-s2", "cat.gd", "func land", "create_tween"),
        ],
        [
          "Let the camera tremble when shake is above 0. main.gd sets it after a bump.",
          script("cat.gd", "_physics_process"),
          code("6-s2", "cat.gd", "shake = move_toward", "$Camera.offset"),
        ],
        ["Run the scene, and bump into something.", RUN],
      ],
      "Some people feel sick when the picture shakes. Where would you put a switch for it?",
      [
        [
          "Dust comes all the time.",
          "Compare with was_in_air, so that it comes only in the moment of landing.",
        ],
        [
          "The camera never gets quiet.",
          "move_toward has to bring shake back to 0.",
        ],
      ],
    ),
    quiz(
      "What is the right order in each step?",
      "Compare with was_in_air, and then set it anew",
      ["Set was_in_air, and then compare", "The order does not matter"],
      "Otherwise, both are always the same.",
      1,
    ),
  ),
  task(
    [
      "The kite",
      "Add a gift that changes the jump for six seconds.",
      "After many jumps, the hands know the rhythm. A kite breaks it, and for a moment the same town is another game.",
      "A cat that glides.",
    ],
    guide(
      "kite",
      ["Script", "cat.gd", "kite"],
      BASICS,
      [
        [
          "In cat.gd, fall slowly while Space is held and the kite is there.",
          script("cat.gd", "_physics_process"),
          code("7-s1", "cat.gd", "kite -= delta", "Glide"),
        ],
        [
          "In world.gd, put some onto roofs. In main.gd, give it to the cat.",
          script("main.gd", "touch"),
          code("7-s1", "main.gd", '"kite":', "$Cat.kite"),
        ],
        ["Run the scene, and catch a kite.", RUN],
      ],
      "Invent a second gift. It should change how you play, and not only give points.",
      [
        [
          "The cat flies for ever.",
          "minf only slows the way down. The cat still has to fall a little.",
        ],
        [
          "Nobody notices when the kite ends.",
          "Hide it at the end, or let it blink in the last second.",
        ],
      ],
    ),
    quiz(
      "velocity.y is -300 on the way up, and the cat holds a kite. What does minf(velocity.y, 80) give?",
      "-300",
      ["80", "0"],
      "The smaller number wins. So the way up stays as it is.",
      3,
    ),
  ),
  task(
    [
      "Pieces with rhythm",
      "Build roofs out of short patterns that somebody has thought up.",
      "Chance alone is noise. Chance that chooses between good pieces is music, and there is always another song.",
      "..c..f.c...",
    ],
    guide(
      "PATTERNS",
      ["Script", "world.gd", "PATTERNS"],
      CLASS + "array.html",
      [
        [
          "In world.gd, write patterns. One letter is a third of a second.",
          script("world.gd", "PATTERNS"),
          code("7-s2", "world.gd", "const PATTERNS", "]"),
        ],
        [
          "Choose one of those that may come already, and put its things onto the roof.",
          script("world.gd", "add_roof"),
          code("7-s2", "world.gd", "for i in row.length", '"k"'),
        ],
        ["Run the scene, and run far.", RUN],
      ],
      "Write a pattern of your own, and play only this one until it is good. Then put it to the others.",
      [
        [
          "A chimney stands where the cat lands.",
          "Leave the first two letters free, and the last two, too.",
        ],
        [
          "New pieces never come.",
          "from is counted in meters, and next.x in pixels. 50 pixels are a meter.",
        ],
      ],
    ),
    quiz(
      "Why are patterns written in seconds, and not in pixels?",
      "They stay playable when the cat gets faster",
      ["Seconds need less memory", "Pixels are different on each screen"],
      "The distance grows with the speed.",
      1,
    ),
  ),
  task(
    [
      "The town of the day",
      "Let everybody run through the same town today.",
      "“How far did you get today?” Such a question brings people back. It needs one line.",
      "One town for the whole world.",
    ],
    guide(
      "seed",
      ["Script", "world.gd", "_ready"],
      CLASS + "randomnumbergenerator.html",
      [
        [
          "In world.gd, make the seed out of the date.",
          script("world.gd", "_ready"),
          code("8-s1", "world.gd", "func _ready", "dice.seed"),
        ],
        [
          "All chance of the town comes from dice. Other things, such as the trembling camera, must not use it.",
          script("world.gd", "dice"),
          code("8-s1", "world.gd", "var dice"),
        ],
        ["Run the scene two times, and compare.", RUN],
      ],
      "Change the date in your head: how would you let somebody choose between today's town and a new one?",
      [
        [
          "The town is the same, but the fish are not.",
          "Something still uses randf without dice.",
        ],
        [
          "Friends in another country have another town.",
          "Their day begins earlier. Use the date in UTC.",
        ],
      ],
    ),
    quiz(
      "Two computers use the same seed. What is the same?",
      "All numbers, one after the other",
      ["Only the first number", "The speed of the game"],
      "Dice in a computer are worked out. They only look like chance.",
      1,
    ),
  ),
  task(
    [
      "A flag at your record",
      "Keep the best run, and show it in the town.",
      "A number is soon forgotten. A flag that comes nearer, with one life left, is not.",
      "New record!",
    ],
    guide(
      "best",
      ["Script", "main.gd", "finish"],
      "tutorials/io/saving_games.html",
      [
        [
          "In main.gd, read the best run, and write it when it was beaten.",
          script("main.gd", "finish"),
          code("8-s2", "main.gd", "if meters() > best", "store_string"),
        ],
        [
          "In world.gd, put a flag onto the roof of this place.",
          script("world.gd", "add_roof"),
          code("8-s2", "world.gd", "if best > 0", "add_child(flag)"),
        ],
        ["Run the scene, lose, and run again.", RUN],
      ],
      "Let two people play by turns. Does the flag change how they play?",
      [
        ["The flag hangs in a gap.", "maxf moves it onto the next roof."],
        [
          "The record is always beaten.",
          "Compare before you write the file, and keep the old number for the text.",
        ],
      ],
    ),
    quiz(
      "What do most people do right after a run that ended just before the flag?",
      "They run once more",
      ["They close the game", "They delete the record"],
      "A goal that was almost reached pulls strongly.",
      1,
    ),
  ),
];

export default lessonsOf("endless-runner-in-godot", tasks);
