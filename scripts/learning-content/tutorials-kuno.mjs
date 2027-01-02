// Tutorials: Pinball in Godot. Shorthand is documented in common.mjs and kit.mjs.
// Every step was done in Godot 4.8 on 2 January 2027 and filmed (scripts/videos/godot).
// The videos show the same steps in the same order.
import { lessonsOf, quiz } from "./code-lessons.mjs";
import * as c from "./kuno.mjs";
import { CLASS, guide, kit, RUN, script, tree } from "./kit.mjs";

const { code, task } = kit(
  c,
  "You know variables, functions and signals, for example from GDScript for Beginners",
);
const BODIES = "tutorials/physics/physics_introduction.html";
const SIGNALS = "getting_started/step_by_step/signals.html";

const tasks = [
  task(
    [
      "A table out of points",
      "Build all walls of the table from lines of points, and drop the ball.",
      "A hedgehog falls through an empty garden, and is gone. It is over in two seconds, and still you want to see it again.",
      "Kuno rolls.",
    ],
    guide(
      "WALLS",
      ["Script", "table.gd", "WALLS"],
      BODIES,
      [
        [
          "Select Table, and attach a script. Write the walls as lists of points.",
          tree("Main", "Table"),
          code("1-s1", "table.gd", "const WALLS", "Vector2(550, 462)]"),
        ],
        [
          "Write add_wall. It lays a capsule between two points. Then attach main.gd to Main, which makes the ball.",
          script("table.gd", "add_wall"),
          code("1-s1", "table.gd", "func add_wall", "add_child(wall)"),
        ],
        ["Run the scene, and watch the ball.", RUN],
      ],
      "Change one point, and make the garden narrower at the top. What does the ball do now?",
      [
        [
          "The ball falls through a wall.",
          "The capsule has to be turned by a quarter: it stands upright at first. That is why PI / 2 is added.",
        ],
        [
          "I see the walls, but the ball ignores them.",
          "_draw only paints. add_wall has to be called for each pair of points.",
        ],
      ],
    ),
    quiz(
      "A line has five points. How many capsules does it get?",
      "4",
      ["5", "6"],
      "One between each two neighbors.",
      1,
    ),
  ),
  task(
    [
      "The spring",
      "Shoot the ball with a spring that you can press for as long as you like.",
      "You hold the key, and the spring goes down. Now you can still decide. Then you let go, and your stomach jumps with the ball.",
      "Whoosh!",
    ],
    guide(
      "power",
      ["Script", "main.gd", "shoot"],
      CLASS + "rigidbody2d.html",
      [
        [
          "While Space is held, let power grow up to 1. When it is let go, shoot.",
          script("main.gd", "_physics_process"),
          code(
            "1-s2",
            "main.gd",
            "if Input.is_key_pressed(KEY_SPACE)",
            "shoot()",
          ),
        ],
        [
          "Write shoot. Only a ball that lies in the lane gets a push.",
          script("main.gd", "shoot"),
          code("1-s2", "main.gd", "func shoot", "power = 0.0"),
        ],
        ["Run the scene. Press shortly, and then for a second.", RUN],
      ],
      "Find the smallest power at which the ball leaves the lane.",
      [
        [
          "The ball comes back into the lane.",
          "Look at Gate in the scene. Its shape has One Way Collision, and its upper side has to look to the garden.",
        ],
        [
          "It flies a little higher each time I hold longer than a second.",
          "minf has to keep power at 1.",
        ],
      ],
    ),
    quiz(
      "power is 0.5. How strong is the push of 350 + 650 * power?",
      "675",
      ["500", "1000"],
      "350 + 325.",
      1,
    ),
  ),
  task(
    [
      "Two flippers",
      "Turn two flippers with the arrow keys, and keep the ball in the game.",
      "Now the table belongs to you. Two fingers, two boards, and a ball that wants to get away.",
      "Clack!",
    ],
    guide(
      "flipper",
      ["Script", "flipper.gd", "_physics_process"],
      CLASS + "animatablebody2d.html",
      [
        [
          "In flipper.gd, turn to UP while the key is held, and to REST otherwise.",
          script("flipper.gd", "_physics_process"),
          code("2-s1", "flipper.gd", "func _physics_process", "move_toward"),
        ],
        [
          "Select Right in the scene, and look at the inspector. Its key is Right, and side is -1.",
          "Inspector ▸ Right ▸ Key, Side",
        ],
        ["Run the scene, and keep the ball in the game for ten seconds.", RUN],
      ],
      "Write 5 and then 60 for SPEED. With which one can you aim?",
      [
        [
          "The ball goes through the flipper.",
          "Look at the project settings: Physics ▸ Common ▸ Physics Ticks per Second. This project has 240.",
        ],
        ["The right flipper turns down.", "Multiply the goal with side."],
      ],
    ),
    quiz(
      "Why does the flipper move in _physics_process, and not in _process?",
      "The ball is pushed in the steps of the physics",
      ["_process does not know any keys", "It is drawn earlier there"],
      "Both have to move in the same rhythm.",
      1,
    ),
  ),
  task(
    [
      "Three balls",
      "Count lost balls, and lay the next one into the lane.",
      "Three tries are a whole story: one to look, one to learn, and one for which your heart beats faster.",
      "Balls: 2",
    ],
    guide(
      "lose",
      ["Script", "main.gd", "lose"],
      CLASS + "node.html",
      [
        [
          "In each step, look whether a ball has fallen out at the bottom.",
          script("main.gd", "_physics_process"),
          code("2-s2", "main.gd", "if ball.position.y > 575.0", "lose(ball)"),
        ],
        [
          "Write lose. It removes the ball, and brings the next one, or ends the game.",
          script("main.gd", "lose"),
          code("2-s2", "main.gd", "func lose", "Enter: again"),
        ],
        ["Run the scene, and lose three balls.", RUN],
      ],
      "Write 5 for balls. Is each of them still important to you?",
      [
        [
          "One ball costs two lives.",
          "Take it out at once with remove_child. queue_free waits until the end of the picture.",
        ],
        [
          "Enter also works in the middle of the game.",
          "Ask whether balls is 0.",
        ],
      ],
    ),
    quiz(
      "Why is the line at 575, and not at 540?",
      "The ball should be out of sight first",
      ["The window is 575 high", "The flippers reach down to there"],
      "Then nobody sees it disappear.",
      1,
    ),
  ),
  task(
    [
      "Mushrooms",
      "Let three mushrooms throw the ball away.",
      "Ping, ping, ping! The ball jumps between the red heads, and you do not have to do anything but watch with your mouth open.",
      "A mushroom that grows for a moment.",
    ],
    guide(
      "hit",
      ["Script", "bumper.gd", "hit"],
      CLASS + "rigidbody2d.html",
      [
        [
          "Look at ball.gd, which is finished already. It calls hit for everything that has this function.",
          script("ball.gd", "touch"),
          code("3-s1", "ball.gd", "func touch", "body.hit(self)"),
        ],
        [
          "In bumper.gd, write hit. It pushes the ball away from the middle of the mushroom.",
          script("bumper.gd", "hit"),
          code("3-s1", "bumper.gd", "func hit", "0.18)"),
        ],
        ["Run the scene, and shoot into the mushrooms.", RUN],
      ],
      "Write 900 instead of 260. How long do you like this table?",
      [
        [
          "The ball does not notice anything.",
          "Contact Monitor has to be on for the ball, and Max Contacts Reported more than 0.",
        ],
        [
          "The ball gets faster and faster.",
          "limit_length in ball.gd keeps it at 1300.",
        ],
      ],
    ),
    quiz(
      "The ball is above the mushroom. Where does direction_to point?",
      "Up",
      ["Down", "To the flippers"],
      "From the mushroom to the ball.",
      1,
    ),
  ),
  task(
    [
      "Ten points",
      "Give points for each mushroom.",
      "The same table, and one number in the corner. Suddenly you do not want to stop any more.",
      "10, 20, 30 …",
    ],
    guide(
      "touched",
      ["Script", "bumper.gd", "touched"],
      SIGNALS,
      [
        [
          "In bumper.gd, declare the signal touched, and send it at the end of hit.",
          script("bumper.gd", "touched"),
          code("3-s2", "bumper.gd", "signal touched"),
        ],
        [
          "In main.gd, connect all mushrooms with add. bind gives the number of points to it.",
          script("main.gd", "_ready"),
          code("3-s2", "main.gd", "for bumper in", "add.bind(10)"),
        ],
        ["Run the scene, and collect 200 points.", RUN],
      ],
      "Should the mushroom in the middle be worth more? How do you write this?",
      [
        [
          "All mushrooms give points, and one does not.",
          "Look whether it is a child of Bumpers. The loop only finds those.",
        ],
        [
          "An error: too many arguments.",
          "The signal sends nothing itself. Only the number from bind arrives.",
        ],
      ],
    ),
    quiz(
      "What does add.bind(10) make?",
      "A call of add that already knows the 10",
      ["Ten calls of add", "A button for the key 10"],
      "The signal only has to call it.",
      1,
    ),
  ),
  task(
    [
      "Three leaves",
      "Let leaves fall when they are hit, and reward the whole set.",
      "Two are down, and one is still hanging there. You have forgotten everything else. There is only this one leaf.",
      "“All leaves!”",
    ],
    guide(
      "set_deferred",
      ["Script", "leaf.gd", "set_down"],
      CLASS + "object.html",
      [
        [
          "In leaf.gd, remember whether it is down, and switch off its shape a moment later.",
          script("leaf.gd", "set_down"),
          code("4-s1", "leaf.gd", "func set_down", "set_deferred"),
        ],
        [
          "In main.gd, write check_leaves. all asks each of them.",
          script("main.gd", "check_leaves"),
          code("4-s1", "main.gd", "func check_leaves", "set_down(false)"),
        ],
        ["Run the scene, and aim at the left wall.", RUN],
      ],
      "Let the leaves come back after ten seconds, even if one is still hanging. What changes?",
      [
        [
          "An error: “Can't change this state while flushing queries.”",
          "Use set_deferred for the shape. The collision has to be over first.",
        ],
        [
          "An invisible leaf stops the ball.",
          "Hiding the picture does not switch off the shape.",
        ],
      ],
    ),
    quiz(
      "One leaf gives 50, and all three give 500 more. How much is the whole set?",
      "650",
      ["500", "550"],
      "3 x 50 + 500.",
      1,
    ),
  ),
  task(
    [
      "Three ways at the top",
      "Light up three lanes, and multiply all points.",
      "The ball falls into one of three gaps, and you hold your breath each time: please, the left one!",
      "All points x2.",
    ],
    guide(
      "times",
      ["Script", "main.gd", "check_lanes"],
      CLASS + "area2d.html",
      [
        [
          "In table.gd, add four short walls. In lane.gd, light up when the ball rolls through.",
          script("lane.gd", "set_lit"),
          code("4-s2", "lane.gd", "func _ready", "queue_redraw"),
        ],
        [
          "In main.gd, write check_lanes, and multiply with times in add.",
          script("main.gd", "check_lanes"),
          code("4-s2", "main.gd", "func check_lanes", "set_lit(false)"),
        ],
        ["Run the scene, and light all three.", RUN],
      ],
      "On many tables, the flippers move the lights to the left and to the right. Can you build this?",
      [
        [
          "The lanes light up at the start, without a ball.",
          "Areas notice walls, too. Their collision mask has to be the layer of the ball only, which is 2.",
        ],
        ["times is still 5 with the next ball.", "Set it back to 1 in lose."],
      ],
      "The first mistake was ours. The wheel of the next task touched a wall, and asked the wall for its speed.",
    ),
    quiz(
      "times is 3. How much is a mushroom worth?",
      "30",
      ["10", "13"],
      "10 x 3.",
      1,
    ),
  ),
  task(
    [
      "The wheel",
      "Let a board turn when the ball flies through it.",
      "Trrrrr! The faster your shot was, the longer it sings. It is the best sound of each arcade, also when you only hear it in your head.",
      "A blue board that turns.",
    ],
    guide(
      "wheel",
      ["Script", "wheel.gd", "_process"],
      "tutorials/2d/custom_drawing_in_2d.html",
      [
        [
          "In wheel.gd, take over the speed of the ball, and let it get less with time.",
          script("wheel.gd", "_process"),
          code("5-s1", "wheel.gd", "var before", "touched.emit()"),
        ],
        [
          "Draw a rectangle, whose height follows sin. In table.gd, add the wall beside it, and in main.gd, connect it.",
          script("wheel.gd", "_draw"),
          code("5-s1", "wheel.gd", "func _draw", "draw_rect"),
        ],
        ["Run the scene, and shoot up at the right.", RUN],
      ],
      "Add a soft click for each half turn. How do you make it lower when the wheel gets slower?",
      [
        [
          "The ball bounces off the wheel.",
          "It has to be an Area2D, which only notices things.",
        ],
        [
          "It gives hundreds of points in a second.",
          "Count half turns, and not pictures. Compare the whole numbers before and after.",
        ],
      ],
    ),
    quiz(
      "turn goes from 3.0 to 3.3. Is there a point for it?",
      "Yes, because PI lies between them",
      ["No, because it is less than 1", "Only with two balls"],
      "3.14 is half a turn.",
      1,
    ),
  ),
  task(
    [
      "The burrow",
      "Catch the ball in a hole, and throw it out again.",
      "Suddenly it is quiet. The ball is gone, and you can breathe. And then, quick, both fingers to the keys!",
      "+500, and a pause.",
    ],
    guide(
      "freeze",
      ["Script", "burrow.gd", "catch"],
      CLASS + "rigidbody2d.html",
      [
        [
          "In burrow.gd, freeze the ball, and pull it into the middle.",
          script("burrow.gd", "catch"),
          code("5-s2", "burrow.gd", "func catch", "0.1)"),
        ],
        [
          "After a second, let it go with a new speed. In main.gd, connect the burrow with 500 points.",
          script("burrow.gd", "catch"),
          code("5-s2", "burrow.gd", "await get_tree()", "randf_range"),
        ],
        ["Run the scene, and aim at the hole.", RUN],
      ],
      "Write 3 seconds instead of 1. Is it still a present, or does it get boring?",
      [
        [
          "The ball stays in the hole for ever.",
          "Set freeze to false again, and give it a speed.",
        ],
        [
          "The burrow pays again and again.",
          "Ask first whether the ball is frozen already, and throw it far enough away.",
        ],
      ],
    ),
    quiz(
      "Why is the new speed a little random?",
      "So that nobody can learn one single answer",
      [
        "Physics needs random numbers",
        "So that the ball gets faster each time",
      ],
      "You have to look each time.",
      1,
    ),
  ),
  task(
    [
      "Push the table",
      "Let players push the table, but not too often.",
      "Everybody does it, and everybody feels a bit guilty. A game that knows this has understood people.",
      "“Too wild! The flippers are asleep.”",
    ],
    guide(
      "push_table",
      ["Script", "main.gd", "push_table"],
      CLASS + "tween.html",
      [
        [
          "With Up, push all balls a little, and let the table jump.",
          script("main.gd", "push_table"),
          code("6-s1", "main.gd", "func push_table", "0.2)"),
        ],
        [
          "Count nudges, and let them get less with time. With more than three, switch off both flippers.",
          script("main.gd", "set_tilt"),
          code("6-s1", "main.gd", "func set_tilt", "asleep"),
        ],
        ["Run the scene. Push once, and then five times.", RUN],
      ],
      "How can you warn people before the last push?",
      [
        [
          "The flippers sleep for the rest of the night.",
          "In lose, call set_tilt(false).",
        ],
        [
          "I can push without an end.",
          "0.4 in a second is forgotten. With 4, nobody is ever caught.",
        ],
      ],
    ),
    quiz(
      "nudges is 2, and 0.4 is forgotten in a second. After how many seconds is it 0?",
      "5",
      ["2", "0.8"],
      "2 divided by 0.4.",
      1,
    ),
  ),
  task(
    [
      "Once more, for free",
      "Give the ball back when it is lost right after the start.",
      "The ball shoots up, jumps twice, and falls straight into the gap. Nobody could have done anything. A friendly game knows this.",
      "“Safe!”",
    ],
    guide(
      "save_time",
      ["Script", "main.gd", "save_time"],
      CLASS + "canvasitem.html",
      [
        [
          "When you shoot, set save_time to nine seconds, and count it down.",
          script("main.gd", "_physics_process"),
          code("6-s2", "main.gd", "save_time -= delta", "$Saver.visible"),
        ],
        [
          "In lose, bring a new ball without taking a life, as long as there is time left.",
          script("main.gd", "lose"),
          code("6-s2", "main.gd", "if save_time > 0.0", "return"),
        ],
        ["Run the scene, and do not touch the flippers.", RUN],
      ],
      "Should it also work the second time? Write a rule for it.",
      [
        [
          "I never lose a ball.",
          "save_time has to be counted down in each step.",
        ],
        [
          "The time is over before I shoot.",
          "Set it in shoot, and not when the ball is laid into the lane.",
        ],
      ],
    ),
    quiz(
      "Why does the word Safe! have to be seen?",
      "Who knows it plays more bravely",
      ["Otherwise, the time does not run", "So that the ball is easier to see"],
      "Mercy that nobody notices does not calm anybody.",
      1,
    ),
  ),
  task(
    [
      "What now?",
      "Give players one goal after the other.",
      "“Knock down 3 leaves.” Now there is a left and a right, a good shot and a bad one. Luck turns into skill.",
      "2 of 3.",
    ],
    guide(
      "Missions",
      ["Script", "missions.gd"],
      "tutorials/scripting/gdscript/gdscript_basics.html",
      [
        [
          "In missions.gd, write each goal as a row: text, kind, number and points.",
          script("missions.gd", "ALL"),
          code("7-s1", "missions.gd", "Wake up 8", "Visit the burrow"),
        ],
        [
          "In main.gd, connect everything with event. It gives points, and looks whether it fits to the goal.",
          script("main.gd", "event"),
          code("7-s1", "main.gd", "func event", "add(now.points)"),
        ],
        ["Run the scene, and reach the first goal.", RUN],
      ],
      "Write a goal for the lanes at the top. Which two lines do you need?",
      [
        [
          "The number never grows.",
          "The names have to be the same in missions.gd and in _ready, letter by letter.",
        ],
        [
          "After the last goal, there is an error.",
          "% begins again at 0 when the list is over.",
        ],
      ],
    ),
    quiz(
      "There are four goals, and mission is 3. What is (mission + 1) % 4?",
      "0",
      ["4", "1"],
      "After the last one, the first one comes again.",
      1,
    ),
  ),
  task(
    [
      "The whole family",
      "Bring two more balls after the last goal.",
      "Three hedgehogs at once! You cannot look at all of them, you laugh and press everything, and this is exactly how it should be.",
      "“The whole family is here!”",
    ],
    guide(
      "friends",
      ["Script", "main.gd", "friends"],
      CLASS + "packedscene.html",
      [
        [
          "Write friends. Two balls come out of the burrow, one after the other.",
          script("main.gd", "friends"),
          code("7-s2", "main.gd", "func friends", "save_time = 9.0"),
        ],
        [
          "In lose, stop when there is another ball on the table.",
          script("main.gd", "lose"),
          code("7-s2", "main.gd", "if $Balls.get_child_count() > 0", "return"),
        ],
        ["Run the scene. Reach all four goals, and hold on.", RUN],
      ],
      "While three balls are there, let all points count twice. Where do you write this?",
      [
        [
          "I lose three lives in two seconds.",
          "Ask for the other balls before you take a life.",
        ],
        [
          "Two balls stick together at the burrow.",
          "Wait between them, and give each one a speed.",
        ],
      ],
    ),
    quiz(
      "Two balls are on the table, and one falls out. What happens to balls?",
      "Nothing",
      ["It gets 1 less", "It becomes 2"],
      "balls counts tries, and not hedgehogs.",
      1,
    ),
  ),
  task(
    [
      "The five best nights",
      "Save the best points, and show them in order.",
      "Yesterday, you had 20,500. It stands there, and looks at you. One more game, only one!",
      "1.  20500",
    ],
    guide(
      "best",
      ["Script", "main.gd", "game_over"],
      "tutorials/io/saving_games.html",
      [
        [
          "Load the list, add this night, sort it, and keep the first five.",
          script("main.gd", "game_over"),
          code("8-s1", "main.gd", "var best := []", "slice(0, 5)"),
        ],
        [
          "Save it as JSON, and write it line by line.",
          script("main.gd", "game_over"),
          code("8-s1", "main.gd", "FileAccess.open", "best[i]]"),
        ],
        ["Run the scene, and play two nights.", RUN],
      ],
      "Mark the line of this night, so that people find themselves.",
      [
        [
          "The list begins with the worst one.",
          "sort puts the smallest one first. Call reverse after it.",
        ],
        [
          "The list is always empty.",
          "Look for the file before you read it, and write it after you have sorted.",
        ],
      ],
    ),
    quiz(
      "The list has five numbers, and yours is the smallest of six. What happens?",
      "slice cuts it off",
      ["It replaces the best one", "The list gets six lines"],
      "Only the first five stay.",
      1,
    ),
  ),
  task(
    [
      "Is it fair?",
      "Free balls that are stuck, and measure how long a ball lasts.",
      "You know your table by heart, and your friends do not. A number tells you what they are too polite to say.",
      "A ball: 23 seconds.",
    ],
    guide(
      "age",
      ["Script", "ball.gd", "still"],
      CLASS + "rigidbody2d.html",
      [
        [
          "In ball.gd, count the seconds without moving, and push the ball after two of them.",
          script("ball.gd", "_physics_process"),
          code("8-s2", "ball.gd", "still = 0.0 if", "-300))"),
        ],
        [
          "In main.gd, collect the age of each ball, and show the average at the end.",
          script("main.gd", "game_over"),
          code("8-s2", "main.gd", "var sum: float", "ages.size())"),
        ],
        ["Run the scene, and let somebody else play.", RUN],
      ],
      "Make the gap between the flippers 20 pixels smaller. How much does the average change?",
      [
        [
          "The ball jumps while I wait at the start.",
          "Balls in the lane may lie still. Ask for position.x first.",
        ],
        [
          "The average is far too small.",
          "Balls that come back for free count, too. Leave them out if you like.",
        ],
      ],
      "We let a program play four games. It only flips when a ball is near. Its 17 balls lasted 20 seconds on average, and the longest one 55.",
    ),
    quiz(
      "Three balls lasted 10, 20 and 30 seconds. What is the average?",
      "20",
      ["30", "60"],
      "60 divided by 3.",
      1,
    ),
  ),
];

export default lessonsOf("pinball-in-godot", tasks);
