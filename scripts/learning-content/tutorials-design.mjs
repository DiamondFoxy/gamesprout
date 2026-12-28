// Tutorials: Game Design Basics. Shorthand is documented in common.mjs, and `second` is
// the other task of a lesson. Every step was done in Godot 4.8 on 28 December 2026 and
// filmed (scripts/videos/godot). The videos show the same steps in the same order.
import * as c from "./game-design.mjs";

const D = "https://docs.godotengine.org/en/stable/";
const RUN = "Run bar ▸ Run Current Scene (F6)";
const MAIN = "Script ▸ main.gd";
const CAT = "Script ▸ cat.gd";
const inspector = (path) => "Inspector ▸ " + path;
const pre = [
  "Godot 4.3 or newer, with the project of this task. You can download it above the steps",
  "You can open a project, run a scene with F6, and type a few lines into a script. All code stands below the steps",
];
/** The lines of a finished script, from one text to another one. */
const code = (task, file, first, last = first) => {
  const rows = c.projects[task].end[file].split("\n");
  const a = rows.findIndex((row) => row.includes(first));
  const b = rows.findIndex((row, n) => n >= a && row.includes(last));
  if (a < 0 || b < 0)
    throw Error(`${task}: not in ${file}: ${first} … ${last}`);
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
const SIGNALS = "getting_started/step_by_step/signals.html";
const EXPORTS = "tutorials/scripting/gdscript/gdscript_exports.html";
const TWEEN = "classes/class_tween.html";

const tasks = [
  task(
    [
      "Turn a toy into a game",
      "Give the player a goal, and show how far away it is.",
      "Moving around is fun for ten seconds. A goal turns it into a game, because the player now wants something.",
      "A mouse that has to find five pieces of cheese, and a text that counts them.",
    ],
    godot(
      "connect",
      ["Script", "main.gd", "connect"],
      SIGNALS,
      [
        [
          "Press F6, and walk with the arrow keys.",
          RUN,
          { see: "You can walk through the cheese, and nothing happens." },
        ],
        [
          "Count the cheese, and connect the signal of each piece.",
          MAIN + " ▸ _ready",
          code("1-s1", "main.gd", "var left", "show_text()"),
        ],
        [
          "Write the first rule: a touched piece disappears, and one less is left.",
          MAIN + " ▸ _on_cheese_touched",
          code("1-s1", "main.gd", "func _on_cheese_touched", "show_text()"),
        ],
        [
          "Show the goal, the way to it, and the moment when it is reached.",
          MAIN + " ▸ show_text",
          code("1-s1", "main.gd", "func show_text", "You did it"),
        ],
        [
          "Press F6 again, and collect everything.",
          RUN,
          { see: "You did it!" },
        ],
      ],
      "Ask somebody to play it without a word from you. If they collect the cheese, the goal is clear.",
      [
        [
          "The text does not change.",
          "show_text is called only in _ready. Call it each time a number changes, too.",
        ],
        [
          "Red text: the signal is already connected.",
          "The line stands twice in _ready. One connection for each piece is enough.",
        ],
      ],
      "The ideas of this course work in every engine. We use Godot, because there you can change a number and play again within seconds.",
    ),
    quiz(
      "What does a toy need to become a game?",
      "A goal that the player wants to reach",
      ["Better pictures and music", "A second player"],
      "A ball is a toy. With a goal line, it becomes football.",
      1,
    ),
  ),
  task(
    [
      "Add a danger",
      "Put a cat into the room, and give it a rule.",
      "A goal without a danger is only work. When something can go wrong, each step becomes interesting.",
      "A cat that walks through the middle, and sends you back to the start.",
    ],
    godot(
      "2D view",
      ["Scene view", "2D"],
      "getting_started/step_by_step/instancing.html",
      [
        [
          "Select Main, and drag cat.tscn from the FileSystem into the middle of the room.",
          "FileSystem dock ▸ cat.tscn",
        ],
        [
          "Look at its Position. It should cross the way between the pieces, at about 480 and 235.",
          inspector("Transform ▸ Position"),
        ],
        [
          "Press F6, and walk into the cat.",
          RUN,
          { see: "Nothing happens. It has no rule yet." },
        ],
        [
          "Connect the cat in _ready, and write what happens when it touches the mouse.",
          MAIN + " ▸ _on_caught",
          {
            code: [
              "gdscript",
              "	$Cat.body_entered.connect(_on_caught)\n\n" +
                c.danger.slice(c.danger.indexOf("func _on_caught")).trimEnd(),
            ],
          },
        ],
        [
          "Press F6, and try to get everything.",
          RUN,
          { see: "Now you wait, look and plan." },
        ],
      ],
      "Move the cat into a corner, and play again. The rule is the same, but the danger is gone. The place decides, and not only the rule.",
      [
        [
          "Red text: Node not found: Cat.",
          "The cat has another name, or lies below another node. It has to be a child of Main with the name Cat.",
        ],
        [
          "The game begins again at once.",
          "The cat stands on the mouse. Give it another place.",
        ],
      ],
    ),
    quiz(
      "Why does the cat make the game more interesting?",
      "The player has to decide when to go",
      ["The room has one more color", "The game takes less time"],
      "Goal and danger pull in different directions. In between, there are decisions.",
    ),
  ),
  task(
    [
      "Ask a good question",
      "Let the player choose between a safe little and a risky lot.",
      "One more, or home? This question keeps people in thousands of games, from card games to raids.",
      "Cheese that counts only in the hole, and is worth more together.",
    ],
    godot(
      "Risk and reward",
      ["Script", "main.gd", "_on_hole_entered"],
      SIGNALS,
      [
        [
          "Press F6. Think about how many decisions you make.",
          RUN,
          { see: "Hardly any. You just run from piece to piece." },
        ],
        [
          "Add carried and points. A touched piece is only carried now.",
          MAIN,
          code("2-s1", "main.gd", "var left", "var points"),
        ],
        [
          "In the hole, the first piece counts 1, the second one 2, and so on.",
          MAIN + " ▸ _on_hole_entered",
          code("2-s1", "main.gd", "func _on_hole_entered", "show_text()"),
        ],
        [
          "Who gets caught loses everything that is carried. Connect the hole, and show both numbers.",
          MAIN + " ▸ _on_caught",
          code("2-s1", "main.gd", "func _on_caught", "show_text()"),
        ],
        [
          "Press F6. Bring some pieces one by one, and some together.",
          RUN,
          { see: "5 points one by one, and up to 15 together." },
        ],
      ],
      "Think aloud while you play. When you hear yourself say “one more”, it works.",
      [
        [
          "Nobody ever risks anything.",
          "The reward is too small. Compare: how much more does the brave way give?",
        ],
        [
          "Everybody always risks everything.",
          "The loss does not hurt. Take more away, or make it more likely.",
        ],
      ],
    ),
    quiz(
      "Five pieces give 5 points one by one, and 15 together. Why?",
      "So that the risk is worth it",
      ["So that the numbers look larger", "So that the game ends sooner"],
      "If both gave the same, the safe way would always be right, and there would be no question.",
    ),
  ),
  task(
    [
      "Give it a price",
      "Balance a number, so that no answer is always the best one.",
      "When one way is always the best, players find it after a few rounds, and stop thinking. This is called a dominant strategy.",
      "A mouse that gets slower with each piece, with a number that feels right.",
    ],
    godot(
      "Weight",
      ["Inspector", "Mouse", "Weight"],
      EXPORTS,
      [
        [
          "Press F6, and always take all five.",
          RUN,
          { see: "15 points, each time. Nothing speaks against it." },
        ],
        [
          "Select Mouse, and look at Weight. Each piece takes so much of the speed 240.",
          inspector("Mouse ▸ Weight"),
        ],
        [
          "Set it to 45, and play.",
          inspector("Mouse ▸ Weight"),
          { see: "With five pieces, only 15 of 240 are left." },
        ],
        ["Set it to 30.", inspector("Mouse ▸ Weight")],
        [
          "Play again, and compare all three.",
          RUN,
          {
            see: "Five are possible, but you have to look for the right moment.",
          },
        ],
      ],
      "Write down for ten rounds how many pieces you brought home each time. If the numbers differ, the question is alive.",
      [
        [
          "You change the number by 1, and feel no difference.",
          "Double it, or halve it. Small steps are only for the end.",
        ],
        [
          "Three numbers were changed at once, and now it is worse.",
          "Change only one, and play. Otherwise you never know which one it was.",
        ],
      ],
      "Numbers with @export can be changed in the Inspector, without touching the script. Do that with all numbers that you want to try.",
    ),
    quiz(
      "You look for a good number. What is the fastest way?",
      "Try far too much and far too little first",
      ["Begin at 1, and add 1 each time", "Take the number of a famous game"],
      "Then you know both ends, and halve the way between them.",
      1,
    ),
  ),
  task(
    [
      "Make actions feel good",
      "Answer each action with a sound and a movement.",
      "Players do the same thing a hundred times. If it feels good each time, they forgive a lot. This is called game feel.",
      "Cheese that pops with a rising tone, and a room that turns red when you are caught.",
    ],
    godot(
      "Game feel",
      ["Script", "main.gd", "create_tween"],
      TWEEN,
      [
        [
          "Press F6, and collect some pieces.",
          RUN,
          { see: "Everything works, and nothing answers." },
        ],
        [
          "Play a sound that gets higher with each carried piece.",
          MAIN + " ▸ _on_cheese_touched",
          code("3-s1", "main.gd", "cheese.set_deferred", "$Pick.play"),
        ],
        [
          "Let the cheese grow and fade, and remove it after that.",
          MAIN + " ▸ _on_cheese_touched",
          code("3-s1", "main.gd", "var tween", "chain()"),
        ],
        [
          "When the mouse is caught, play a deep sound, and color the room for half a second.",
          MAIN + " ▸ _on_caught",
          code("3-s1", "main.gd", "$Ouch.play", "create_tween()"),
        ],
        [
          "Press F6 again, and close your eyes for a moment.",
          RUN,
          { see: "You can hear what happens." },
        ],
      ],
      "Switch the sound off, and play. You should still understand everything, because many people play without sound.",
      [
        [
          "The same piece counts two times.",
          "It is still there while it fades. Switch monitoring off with set_deferred at once.",
        ],
        [
          "Everything shakes and flashes.",
          "Large effects are for large moments. A small action gets a small answer.",
        ],
      ],
      "A full red screen can be hard for people who are sensitive to flashes. Keep it soft and rare, and offer a switch in the settings.",
    ),
    quiz(
      "Why does the tone rise with each piece?",
      "You can hear how much you carry",
      ["High tones are quieter", "The file gets smaller"],
      "Good feedback does not only sound nice. It also tells something.",
    ),
  ),
  task(
    [
      "Warn before it hurts",
      "Show a sign before the cat jumps, so that a mistake is your own.",
      "A hit without a warning feels like cheating. The same hit with a warning makes you want another try. This is called a telegraph.",
      "A cat that shows a red sign for half a second, and then jumps.",
    ],
    godot(
      "Telegraph",
      ["Script", "cat.gd", "$Sign"],
      "classes/class_scenetree.html#class-scenetree-method-create-timer",
      [
        [
          "Press F6, and go near the cat.",
          RUN,
          { see: "It jumps, and you had no chance." },
        ],
        [
          "Look at jump. It takes 0.2 seconds, which is about as long as people need to notice something.",
          CAT + " ▸ jump",
        ],
        [
          "Show the sign first, and wait for half a second.",
          CAT + " ▸ jump",
          code("3-s2", "cat.gd", "$Sign.show", "$Sign.hide"),
        ],
        [
          "Look at place. It is where the mouse was when the cat saw it. So you can get away.",
          CAT + " ▸ jump",
        ],
        [
          "Press F6, and get away from some jumps.",
          RUN,
          { see: "The cat is as fast as before, and still it is fair." },
        ],
      ],
      "Try 0.2 and 1.0 instead of 0.5. One is too short for most people, and with the other one, the cat is no danger any more.",
      [
        [
          "The cat still always hits.",
          "It jumps to the place of now. Remember the place before the wait.",
        ],
        [
          "Nobody sees the sign.",
          "It has to be large, and in another color than everything else. A sound helps, too.",
        ],
      ],
      "We let a small program play eight rounds of 35 seconds, with and without the sign. It needs a quarter of a second to react, like a person. With the sign, it finished all eight rounds, and without it only three.",
    ),
    quiz(
      "What does a telegraph do for the player?",
      "It gives time to react",
      ["It makes the enemy weaker", "It saves the game before a fight"],
      "The enemy stays as strong as before. But the player can learn to read it.",
    ),
  ),
  task(
    [
      "Decide for the player",
      "Make the danger a little smaller than it looks, and the reward a little larger.",
      "Players do not see circles and numbers. They see “I was not even near it!”, and they are angry at the game.",
      "Hits that everybody believes, and cheese that nearly comes by itself.",
    ],
    godot(
      "Radius",
      ["Inspector", "CollisionShape2D", "Shape", "Radius"],
      "classes/class_circleshape2d.html",
      [
        [
          "Press F6. Go close to the cat, and over the edge of some cheese.",
          RUN,
          { see: "Both feel wrong." },
        ],
        [
          "Switch on Debug ▸ Visible Collision Shapes, and run it again.",
          "Debug ▸ Visible Collision Shapes",
          {
            see: "A huge circle around the cat, and a tiny one on the cheese.",
          },
        ],
        [
          "Open cat.tscn, select Shape, click the circle, and set Radius to 34.",
          inspector("Shape ▸ Radius"),
        ],
        [
          "Open cheese.tscn, and set its Radius to 30.",
          inspector("Shape ▸ Radius"),
        ],
        [
          "Save both, go back to the main scene, and play.",
          RUN,
          { see: "Nobody complains any more." },
        ],
      ],
      "Pass the cat as closely as you can. It should feel like luck, and not like a mistake of the game.",
      [
        [
          "The change has no effect.",
          "Save the scene of the cat with Ctrl+S. The main scene uses the saved one.",
        ],
        [
          "Now the cat runs through the mouse without catching it.",
          "The circle is too small. Take about three quarters of the picture.",
        ],
      ],
      "Many games help secretly like this: a jump still works a moment after the edge, and a shot is pulled a little to its target.",
    ),
    quiz(
      "How large should the hit circle of an enemy be?",
      "A little smaller than its picture",
      ["Exactly as large as its picture", "Much larger, to make it exciting"],
      "In doubt, the player should get away. Nobody complains about that.",
      1,
    ),
  ),
  task(
    [
      "Use chance fairly",
      "Make each round different, but never unfair.",
      "Chance brings surprise, and surprise brings people back. But pure chance also makes rounds that nobody can win.",
      "Five places out of nine that you chose yourself, in a new order each time.",
    ],
    godot(
      "shuffle",
      ["Script", "main.gd", "shuffle"],
      "classes/class_array.html#class-array-method-shuffle",
      [
        [
          "Press F6, and then R some times.",
          RUN,
          { see: "Some rounds are far too easy, and some look broken." },
        ],
        [
          "Look at randf_range. Every place is possible, also a bad one.",
          MAIN + " ▸ _ready",
        ],
        [
          "Write down nine good places.",
          MAIN,
          code("4-s2", "main.gd", "const PLACES"),
        ],
        [
          "Shuffle a copy of the list, and give each piece the next place.",
          MAIN + " ▸ _ready",
          code("4-s2", "main.gd", "var places", "pop_back"),
        ],
        [
          "Press R some times again.",
          RUN,
          { see: "Always different, and always good." },
        ],
      ],
      "Play ten rounds, and write down the worst one. If it is still fine, the list is good. If not, remove one place.",
      [
        [
          "Red text: the array is read-only.",
          "A const cannot be shuffled. Make a copy with duplicate first.",
        ],
        [
          "Two pieces lie on top of each other.",
          "Use pop_back. It takes a place out of the list, so nobody else gets it.",
        ],
      ],
      "The same trick helps with rewards. When a chest has a chance of 10 percent, some people open 30 without luck. Put 1 prize and 9 blanks into a list, shuffle it, and take one each time.",
    ),
    quiz(
      "What is better about a shuffled list than about pure chance?",
      "The designer chose every result",
      ["It needs no code at all", "The same round comes each time"],
      "Chance only decides about the order. What can happen is your work.",
    ),
  ),
  task(
    [
      "Measure instead of guessing",
      "Let the game write down how each round went.",
      "You are the worst tester of your own game, because you know every trick. Numbers show how it is for others.",
      "One line for each round, with points, seconds, and how often the mouse was caught.",
    ],
    godot(
      "print",
      ["Script", "main.gd", "print"],
      "tutorials/scripting/debug/output_panel.html",
      [
        [
          "Add two variables: caught and seconds.",
          MAIN,
          code("5-s1", "main.gd", "var caught", "var seconds"),
        ],
        [
          "Count the seconds in _process, and the catches in _on_caught.",
          MAIN + " ▸ _process",
          code("5-s1", "main.gd", "func _process", "seconds +="),
        ],
        [
          "At the end of a round, print all three numbers.",
          MAIN + " ▸ show_text",
          code("5-s1", "main.gd", "print("),
        ],
        [
          "Play three rounds, and read the panel Output. Then let somebody else play.",
          "Bottom panel ▸ Output",
          { see: "One line for each round." },
        ],
        [
          "Write down what you want to see for a new player, such as: caught two or three times, less than a minute.",
          "On paper",
        ],
      ],
      "Compare your own numbers with those of somebody who plays for the first time. The gap is mostly larger than you think.",
      [
        [
          "You look for numbers after the test that prove you right.",
          "Write down before the test what is good. Then the numbers can surprise you.",
        ],
        [
          "Only the average is noted.",
          "One person who was caught 20 times is more important than five who were fine. Look at each line.",
        ],
      ],
      "Ask before you collect something about people, and write down no names. For a small test, a list on paper is enough.",
    ),
    quiz(
      "Why are you a bad tester for your own game?",
      "You already know all the tricks",
      ["You play too slowly", "Your computer is too fast"],
      "What is easy for you can be impossible for somebody who sees it for the first time.",
      1,
    ),
  ),
  task(
    [
      "Draw a difficulty curve",
      "Build four levels that get harder, with a rest in between.",
      "Players learn while they play. If the game does not grow with them, it is boring. If it grows too fast, they stop.",
      "Four levels, and one line that holds the whole curve.",
    ],
    godot(
      "Difficulty curve",
      ["Script", "main.gd", "SPEEDS"],
      "tutorials/scripting/gdscript/gdscript_basics.html#static-variables",
      [
        [
          "Write down the speed of the cat for four levels.",
          MAIN,
          code("5-s2", "main.gd", "const SPEEDS"),
        ],
        [
          "Look at the third number. It is lower than the second one, on purpose.",
          MAIN,
        ],
        [
          "Keep points and level with static, and use the speed in _ready.",
          MAIN,
          code("5-s2", "main.gd", "static var points", "static var level"),
        ],
        [
          "At the end of a round, go to the next level. After the last one, show the result.",
          MAIN + " ▸ finish",
          {
            code: [
              "gdscript",
              c.levels.slice(
                c.levels.indexOf("func finish"),
                c.levels.indexOf("\n\nfunc _unhandled"),
              ),
            ],
          },
        ],
        [
          "Press F6, and play some levels.",
          RUN,
          { see: "The third level feels like a holiday." },
        ],
      ],
      "Draw the four numbers as a line on paper. It should look like stairs with a small step down, and not like a wall.",
      [
        [
          "The points are gone after each level.",
          "The scene is loaded again. Only static variables stay.",
        ],
        [
          "The last level is impossible.",
          "You made it as hard as you can play yourself. Take a quarter away.",
        ],
      ],
      "Speed is only one screw. You can also use the sight of the cat, the length of the warning, the places, or a second cat. Turn only one at a time.",
    ),
    quiz(
      "Why is the third level easier than the second one?",
      "Players feel how good they have become",
      ["The designer made a mistake", "The computer needs a break"],
      "After a hard part, an easier one is a reward, and it gives strength for the finale.",
    ),
  ),
  task(
    [
      "Teach without words",
      "Build a first level that explains the game by itself.",
      "Most people do not read explanations, and nobody remembers them. What you find out yourself, you keep.",
      "A first level with a line of cheese, without a cat, and without a text.",
    ],
    godot(
      "First level",
      ["Script", "main.gd", "LESSON"],
      "getting_started/first_2d_game/index.html",
      [
        ["Press F6. Do you read the text?", RUN],
        [
          "Select Help, and press the key Delete.",
          "Scene dock ▸ Help",
          { see: "Four sentences less." },
        ],
        [
          "Write down five places in a line that begins at the mouse.",
          MAIN,
          code("6-s1", "main.gd", "const LESSON"),
        ],
        [
          "In the first level, use this line, and remove the cat.",
          MAIN + " ▸ _ready",
          code("6-s1", "main.gd", "if level == 0", "queue_free"),
        ],
        [
          "Press F6, and play the first two levels.",
          RUN,
          { see: "First walking, collecting and the hole, and then the cat." },
        ],
      ],
      "Let somebody play who has never seen it, and say nothing. Write down where they stop.",
      [
        [
          "Three new things come at once.",
          "One for each moment: first walking, then carrying, then the cat.",
        ],
        [
          "The first level is boring for those who know the game.",
          "Keep it under 20 seconds, or let them skip it.",
        ],
      ],
      "Some things need words, such as which key opens a menu. Then show one short sentence, exactly when it is needed.",
    ),
    quiz(
      "What does the line of cheese teach?",
      "Walking and collecting, without a word",
      ["The price of cheese", "How the cat thinks"],
      "Who follows the line does exactly what a text would have explained.",
    ),
  ),
  task(
    [
      "Lead the eye",
      "Show the way home with light and movement.",
      "A player has a second to find what matters. Eyes go to what is bright, large, or moving. So you can decide where they look.",
      "A darker room, and a ring that calls only when you carry something.",
    ],
    godot(
      "Modulate",
      ["Inspector", "Visibility", "Modulate"],
      "classes/class_canvasitem.html#class-canvasitem-property-modulate",
      [
        [
          "Press F6, and collect everything.",
          RUN,
          { see: "Nothing tells you where to go now." },
        ],
        [
          "Select Room, and set Modulate to a darker color, such as 9e9eb3.",
          inspector("Visibility ▸ Modulate"),
          { see: "The mouse, the cheese and the cat stand out." },
        ],
        [
          "Show the ring only while the mouse carries something.",
          MAIN + " ▸ show_text",
          code("6-s2", "main.gd", "$Hole/Glow.visible"),
        ],
        [
          "Let the ring grow and shrink, without an end.",
          MAIN + " ▸ _ready",
          code("6-s2", "main.gd", "set_loops", "Vector2(1, 1)"),
        ],
        [
          "Press F6, and look where your eyes go.",
          RUN,
          { see: "To the ring, as soon as you have a piece." },
        ],
      ],
      "Close your eyes nearly, or look at the screen from three metres away. What do you still see? That is what players see first.",
      [
        [
          "Everything glows.",
          "Then nothing stands out. Only one thing may call at a time.",
        ],
        [
          "The ring is visible all the time, and nobody looks at it any more.",
          "Show it when it is needed, and hide it afterwards.",
        ],
      ],
      "Do not use color alone. About one of twelve men sees red and green nearly alike. Movement, brightness and shape work for everybody.",
    ),
    quiz(
      "What does the eye notice first?",
      "Something that moves",
      ["A text in the corner", "The darkest place"],
      "Movement, brightness and size win against everything else.",
    ),
  ),
  task(
    [
      "Give the game a rhythm",
      "Let the cat sleep from time to time.",
      "Tension needs rest. Without quiet moments, players get tired, and nothing feels exciting any more. This is called pacing.",
      "A cat that is awake for six seconds, and sleeps for three.",
    ],
    godot(
      "Pacing",
      ["Inspector", "Cat", "Asleep"],
      EXPORTS,
      [
        [
          "Open cat.gd. Until now, the cat never rests.",
          "FileSystem dock ▸ cat.gd",
        ],
        [
          "Add two numbers for the rhythm, and a clock.",
          CAT,
          code("7-s1", "cat.gd", "@export var awake", "var clock"),
        ],
        [
          "After the awake part, show Zzz, and do nothing else.",
          CAT + " ▸ _physics_process",
          code("7-s1", "cat.gd", "clock += delta", "		return"),
        ],
        [
          "Save, select Cat in the main scene, and set Asleep to 3.",
          inspector("Cat ▸ Asleep"),
        ],
        [
          "Press F6, and play the second level.",
          RUN,
          { see: "You wait, and then you run." },
        ],
      ],
      "Try 2 and 1, and then 12 and 6. The share of sleep is the same, but the feeling is not.",
      [
        [
          "The cat never sleeps.",
          "Asleep is still 0. The number in the Inspector counts, and not the one in the script.",
        ],
        [
          "Players just wait for the sleep.",
          "Make it shorter, or let the round have a clock. Waiting should cost something.",
        ],
      ],
      "Whole games have a rhythm, too: a fight, then a quiet way, then a riddle, and then the boss.",
    ),
    quiz(
      "Why are quiet moments important?",
      "Without them, tension does not feel like tension",
      [
        "They make the game longer and cheaper",
        "The player can close the game",
      ],
      "Loud is only loud next to quiet.",
      1,
    ),
  ),
  task(
    [
      "Offer a real choice",
      "Repair a choice in which one answer is always right.",
      "A choice makes a game personal. But if one answer is better in everything, it is only a test, and everybody gives the same answer.",
      "Fast paws or soft paws, and good reasons for both.",
    ],
    godot(
      "Choice",
      ["Script", "main.gd", "choose"],
      "tutorials/scripting/pausing_games.html",
      [
        [
          "Press F6. Choose one of both offers. This project begins at the second level.",
          RUN,
        ],
        [
          "Look at the numbers: speed, and how much less the cat sees.",
          MAIN + " ▸ _ready",
          {
            see: "50 and 0 against 80 and 80. Nobody would take the first one.",
          },
        ],
        [
          "Take the speed from the second one, and begin at the first level again.",
          MAIN + " ▸ _ready",
          code("7-s2", "main.gd", "$Choice/Fast", "$Choice/Soft"),
        ],
        [
          "Select Soft, and change its text. It has to tell what really happens.",
          inspector("Soft ▸ Text"),
        ],
        [
          "Press F6, play until the choice, and try both in two games.",
          RUN,
          { see: "Both work, but you play differently." },
        ],
      ],
      "Ask some people what they chose, and why. If all have a reason, and not all have the same one, it is a real choice.",
      [
        [
          "People choose without thinking.",
          "They do not know what it means. Say what changes, in a few words.",
        ],
        [
          "One of both is still better.",
          "Do not make it equal in everything. Give each one a moment in which it is the best.",
        ],
      ],
    ),
    quiz(
      "Which one is a real choice?",
      "Run faster, or be seen less",
      ["10 coins, or 20 coins", "Win, or lose"],
      "Each one is better in another situation, and for another kind of player.",
    ),
  ),
  task(
    [
      "Give a reason to play again",
      "Add medals, and remember the best result.",
      "Most small games are played once. A goal just out of reach brings people back, without any trick.",
      "Bronze, silver and gold, and a best result that is still there tomorrow.",
    ],
    godot(
      "ConfigFile",
      ["Script", "main.gd", "ConfigFile"],
      "classes/class_configfile.html",
      [
        [
          "Write medal, with 45 points for gold and 30 for silver.",
          MAIN + " ▸ medal",
          code("8-s1", "main.gd", "func medal", "bronze"),
        ],
        [
          "Choose a file for the best result.",
          MAIN,
          code("8-s1", "main.gd", "const FILE"),
        ],
        [
          "At the end, load it, show both, and save when the result is better.",
          MAIN + " ▸ finish",
          code("8-s1", "main.gd", "var file", "file.save"),
        ],
        [
          "Think about the numbers. Everybody should get bronze, and only a brave player gold.",
          MAIN + " ▸ medal",
        ],
        [
          "Press F6, and play all four levels, two times.",
          RUN,
          { see: "Your best result is still there." },
        ],
      ],
      "60 points are possible. Play until you have gold. If you need less than three tries, raise the number.",
      [
        [
          "The best result is always 0.",
          "It is saved only when points > record, and with the same words as key when you load it.",
        ],
        [
          "Nobody tries for gold.",
          "Show how much is missing: 4 points to gold.",
        ],
      ],
      "Be honest with your players. A reward for each day, a countdown or a loss after a break keep people in the game, too, but not because it is good. Children are easily caught by that.",
    ),
    quiz(
      "What is a good goal for the second round?",
      "One that you just missed",
      ["One that nobody can reach", "One that everybody has already"],
      "“Nearly” is a strong word. It makes people press R.",
    ),
  ),
  task(
    [
      "Put a frame around it",
      "Give the game a title, an end, and a quick way back.",
      "The first and the last ten seconds stay in the mind. And each second between losing and playing again costs players.",
      "Cheese Run: a complete small game with a beginning and an end.",
    ],
    godot(
      "Title",
      ["Script", "main.gd", "$Title"],
      "tutorials/scripting/pausing_games.html",
      [
        [
          "Remember if the game has started. Until then, show the title, and pause.",
          MAIN + " ▸ _ready",
          code("8-s2", "main.gd", "$Title/Go.pressed", "paused = true"),
        ],
        [
          "Write begin for the button Play.",
          MAIN + " ▸ begin",
          code("8-s2", "main.gd", "func begin", "paused = false"),
        ],
        [
          "At the end, show the card with the result.",
          MAIN + " ▸ finish",
          code("8-s2", "main.gd", "$Card/Result", "$Card.show"),
        ],
        [
          "Press F6, and play from the title to the end.",
          RUN,
          { see: "Title, four levels, a choice, and a card." },
        ],
        [
          "Press R. Count the seconds until you can walk again.",
          RUN,
          { see: "Less than one." },
        ],
      ],
      "Show it to somebody, and only say its name. Then watch, and write down what you will change next.",
      [
        [
          "Nothing reacts any more after the pause.",
          "Buttons have to work while the game is paused. Set Process Mode of Title to Always.",
        ],
        [
          "The title comes after every round.",
          "started has to be static, so that it stays when the scene is loaded again.",
        ],
      ],
      "Finish small games. Three finished small ones teach you more about design than a large one that is never done.",
    ),
    quiz(
      "How long should the way back into the game be after losing?",
      "About one second",
      ["As long as the title music", "Three menus"],
      "While the wish for one more try is there, the game should already have started.",
    ),
  ),
];

export default Object.fromEntries(
  Array.from({ length: tasks.length / 2 }, (_, i) => [
    `game-design-basics-${i + 1}`,
    { ...tasks[i * 2], second: tasks[i * 2 + 1] },
  ]),
);
