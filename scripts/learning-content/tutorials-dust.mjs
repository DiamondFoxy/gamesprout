// Tutorials: Survivor Game in Godot. Shorthand is documented in common.mjs and kit.mjs.
// Every step was done in Godot 4.8 on 2 January 2027 and filmed (scripts/videos/godot).
// The videos show the same steps in the same order.
import { lessonsOf, quiz } from "./code-lessons.mjs";
import * as c from "./dust.mjs";
import { CLASS, guide, kit, RUN, script, tree } from "./kit.mjs";

const { code, task } = kit(
  c,
  "You know variables, functions and dictionaries, for example from GDScript for Beginners",
);
const BASICS = "tutorials/scripting/gdscript/gdscript_basics.html";

const tasks = [
  task(
    [
      "An attic without end",
      "Let Mia walk in all directions, on a floor that never ends.",
      "You only walk. This sounds like too little, and it is the secret: with one hand free, the head has time for plans.",
      "Mia on old wooden boards.",
    ],
    guide(
      "Input.get_vector",
      ["Script", "mia.gd", "_process"],
      "tutorials/2d/2d_movement.html",
      [
        [
          "Select Mia, and attach a script. Walk with the arrow keys.",
          tree("Main", "Mia"),
          code("1-s1", "mia.gd", "var way", "flip_h"),
        ],
        [
          "Attach a script to Main. The camera follows, and the floor jumps along in steps of its own pattern.",
          script("main.gd", "_process"),
          code("1-s1", "main.gd", "$Camera.position", "$Floor.position"),
        ],
        ["Run the scene, and walk far away.", RUN],
      ],
      "Write 481 instead of 480 once. What do you see now, and why not before?",
      [
        [
          "The floor trembles.",
          "The step has to be as large as the picture. Then one board lands exactly on another one.",
        ],
        [
          "Mia walks faster across the corner.",
          "get_vector keeps the length at 1. Do not add two keys by yourself.",
        ],
      ],
    ),
    quiz(
      "How large must a floor be, so that it seems endless?",
      "A little larger than the picture",
      ["As large as the whole way", "Endless, so it cannot be done"],
      "It comes along, and nobody sees it jump.",
      2,
    ),
  ),
  task(
    [
      "Dust bunnies",
      "Let dust come from all sides, and keep it from melting together.",
      "One dust bunny is cute. Two hundred are a flood. The whole game lives from this change.",
      "They come.",
    ],
    guide(
      "all",
      ["Script", "swarm.gd", "_process"],
      CLASS + "dictionary.html",
      [
        [
          "Select Swarm, and attach a script. Each bunny is a dictionary in one list.",
          tree("Main", "Swarm"),
          code("1-s2", "swarm.gd", "func add", "all.append"),
        ],
        [
          "Let each one walk to Mia, and away from neighbors that are too near.",
          script("swarm.gd", "_process"),
          code("1-s2", "swarm.gd", "for one in all:", "one.picture.position"),
        ],
        [
          "In main.gd, let them come from a circle outside of the picture.",
          script("main.gd", "come"),
          code("1-s2", "main.gd", "func come", "$Swarm.add"),
        ],
        ["Run the scene, and run away.", RUN],
      ],
      "Take the lines with gap out. Run for half a minute. How many bunnies do you see, and how many are there?",
      [
        [
          "All of them come from the right.",
          "randf() * TAU gives each direction. Look whether TAU is there.",
        ],
        [
          "They appear in the middle of the picture.",
          "620 pixels are just outside of a corner. Smaller numbers can be seen.",
        ],
      ],
    ),
    quiz(
      "Why are the bunnies no CharacterBody2D?",
      "Distances are enough here, and much cheaper",
      ["Dust has no body", "A CharacterBody2D cannot follow anybody"],
      "For hundreds of them, physics would be the most expensive part.",
      1,
    ),
  ),
  task(
    [
      "Soap bubbles",
      "Throw bubbles at the nearest one, without any key.",
      "You do not aim. You decide where to stand, and so you decide who is nearest. It is aiming with the feet.",
      "A bubble on its way.",
    ],
    guide(
      "nearest",
      ["Script", "swarm.gd", "nearest"],
      "tutorials/math/vector_math.html",
      [
        [
          "Select Weapons, and attach a script. Each 0.8 seconds, a bubble flies to the nearest bunny.",
          script("weapons.gd", "throw"),
          code("2-s1", "weapons.gd", "func throw", "flying.append"),
        ],
        [
          "In swarm.gd, go through the list, and keep the nearest one.",
          script("swarm.gd", "nearest"),
          code("2-s1", "swarm.gd", "func nearest", "return best"),
        ],
        ["Run the scene, and watch the bubbles.", RUN],
      ],
      "Let bubbles fly at the weakest one instead. Does the game get easier, or only different?",
      [
        [
          "Error when nobody is there.",
          "nearest gives null then. Ask before you use it.",
        ],
        [
          "Bubbles pile up after some minutes.",
          "Each one needs a time after which it is removed.",
        ],
      ],
    ),
    quiz(
      "Why does nearest compare distance_squared_to, and not distance_to?",
      "The order is the same, and it saves a root each time",
      ["It is more exact", "So that far ones count twice"],
      "If 3 is less than 4, then 9 is less than 16, too.",
      1,
    ),
  ),
  task(
    [
      "Swept",
      "Hit everybody in a circle, and remove who has no health left.",
      "One function for all weapons: a bubble is a small circle, a broom a larger one, and a splash a very large one.",
      "Less dust than before.",
    ],
    guide(
      "sweep",
      ["Script", "swarm.gd", "sweep"],
      CLASS + "array.html",
      [
        [
          "In swarm.gd, write sweep. It tells how many were hit.",
          script("swarm.gd", "sweep"),
          code("2-s2", "swarm.gd", "func sweep", "return count"),
        ],
        [
          "In weapons.gd, let a bubble burst when it has hit somebody.",
          script("weapons.gd", "_process"),
          code("2-s2", "weapons.gd", "if one.time < 0.0 or"),
        ],
        ["Run the scene, and sweep.", RUN],
      ],
      "A bunny has 3 health, and a bubble takes 2. How many bubbles does it need? And with 3?",
      [
        [
          "Some bunnies are skipped.",
          "Never remove something from a list while you go through it. Go through a copy.",
        ],
        [
          "One bubble goes through a whole row.",
          "This is another weapon, and a good one. Here, it bursts at the first one.",
        ],
      ],
    ),
    quiz(
      "What is the use of the number that sweep gives back?",
      "The weapon learns whether it has hit somebody",
      ["It is the health of Mia", "It is the strength of the next bubble"],
      "A bubble bursts at 1 or more.",
      2,
    ),
  ),
  task(
    [
      "Ouch",
      "Let dust hurt for each second, and show the health.",
      "Nothing happens at once, and nothing for free. This lets you run through a gap in the crowd, and pay a little for it.",
      "A red bar that gets shorter.",
    ],
    guide(
      "touch",
      ["Script", "main.gd", "touch"],
      CLASS + "progressbar.html",
      [
        [
          "In main.gd, take health for everybody who touches Mia, multiplied with delta.",
          script("main.gd", "touch"),
          code("3-s1", "main.gd", "func touch", "lerp"),
        ],
        [
          "In mia.gd, add the health. In swarm.gd, say how much a bunny hurts.",
          script("mia.gd", "health"),
          code("3-s1", "mia.gd", "var full", "var health"),
        ],
        ["Run the scene. Stand still, and then run.", RUN],
      ],
      "How long does Mia live with ten bunnies around her? Work it out with 8 points for each of them in a second.",
      [
        [
          "Mia is gone in a moment.",
          "delta is missing. Without it, she pays in each picture.",
        ],
        [
          "Mia stays red.",
          "lerp brings the color back to white, a little in each picture.",
        ],
      ],
      "We let a program stand still, three times. The dust won after 17 seconds each time.",
    ),
    quiz(
      "Four bunnies touch Mia, and each takes 8 a second. How much does she lose in half a second?",
      "16",
      ["32", "4"],
      "4 times 8 times 0.5.",
      1,
    ),
  ),
  task(
    [
      "Crumbs",
      "Leave a crumb for each bunny, and let near ones fly to Mia.",
      "The crumbs lie where the danger was, and where it will be again. So you turn around, and go back into it, smiling.",
      "Green crumbs on their way to Mia.",
    ],
    guide(
      "gather",
      ["Script", "main.gd", "gather"],
      "tutorials/math/vector_math.html",
      [
        [
          "In swarm.gd, tell where somebody was swept. In main.gd, put a crumb there.",
          script("main.gd", "drop_crumb"),
          code("3-s2", "main.gd", "func drop_crumb", "crumbs.append"),
        ],
        [
          "Near crumbs fly to Mia. Very near ones are counted.",
          script("main.gd", "gather"),
          code("3-s2", "main.gd", "func gather", "points += 1"),
        ],
        ["Run the scene, and gather.", RUN],
      ],
      "Write 90 as 30, and then as 300. Where does gathering stop being a decision?",
      [
        [
          "Crumbs run after Mia, and never reach her.",
          "They must be faster than she is. She walks with 190.",
        ],
        [
          "After ten minutes, the game gets slow.",
          "Old crumbs lie far away. Join many small ones to a large one.",
        ],
      ],
    ),
    quiz(
      "Why do crumbs lie there, and do not come to Mia from everywhere?",
      "Fetching them is a risk that you choose",
      ["They would be too fast", "So that the floor looks nicer"],
      "Without the way, there would be no reason to move.",
      1,
    ),
  ),
  task(
    [
      "The next level",
      "Stop everything, and offer three gifts.",
      "From noise to silence: the whole crowd freezes, and you have all the time in the world for one decision.",
      "Gift 1, gift 2, or gift 3?",
    ],
    guide(
      "paused",
      ["Script", "main.gd", "level_up"],
      "tutorials/scripting/pausing_games.html",
      [
        [
          "When there are enough crumbs, pause the game, and show the buttons.",
          script("main.gd", "level_up"),
          code("4-s1", "main.gd", "func level_up", "grab_focus"),
        ],
        [
          "Look at Screen in the inspector. Its process mode is Always, so the buttons work during the pause.",
          "Inspector ▸ Node ▸ Process ▸ Mode",
        ],
        ["Run the scene, and reach level 2.", RUN],
      ],
      "needed grows by four each time. Write down how many crumbs level 10 needs in total.",
      [
        [
          "The buttons cannot be clicked.",
          "They sleep as well. Set the process mode of their layer.",
        ],
        [
          "Two levels at once, and only one gift.",
          "The next one comes when the game goes on, because the crumbs stay.",
        ],
      ],
    ),
    quiz(
      "Why does a level need more crumbs each time?",
      "Mia gets stronger, and sweeps more of them",
      ["So that the bar gets longer", "To punish good players"],
      "So gifts come at about the same pace.",
      1,
    ),
  ),
  task(
    [
      "Three out of five",
      "Write gifts as data, and let one function give all of them.",
      "With five gifts, you have a choice. With fifty, no round is like the one before. So each new gift should cost only one line.",
      "More bubbles!",
    ],
    guide(
      "Gifts.ALL",
      ["Script", "gifts.gd", "ALL"],
      CLASS + "dictionary.html",
      [
        [
          "Read gifts.gd. Each line says whose number changes, and by how much.",
          script("gifts.gd", "ALL"),
          code("4-s2", "gifts.gd", "const ALL", "]"),
        ],
        [
          "In main.gd, shuffle them, show three, and write take.",
          script("main.gd", "take"),
          code("4-s2", "main.gd", "func take", "go_on()"),
        ],
        ["Run the scene, and take some gifts.", RUN],
      ],
      "Write three gifts of your own. One of them should have a disadvantage, too.",
      [
        [
          "One click gives two gifts.",
          "The button still knows the old gift. Take old connections away first.",
        ],
        [
          "Error: Invalid access to property.",
          "value has to be written exactly like the name of the number.",
        ],
      ],
    ),
    quiz(
      "“Faster hands” multiplies with 0.8, and “More bubbles” adds 1. Why not add in both cases?",
      "Subtracting from the wait would reach zero one day",
      [
        "Multiplying is faster for the computer",
        "So that the list looks nicer",
      ],
      "0.8 times 0.8 gets smaller, but never 0.",
      1,
    ),
  ),
  task(
    [
      "Flying brooms",
      "Let brooms circle around Mia.",
      "The bubbles go far, and the brooms stay near. Now you can walk into a crowd, and it opens before you.",
      "Three brooms, equally far apart.",
    ],
    guide(
      "swing",
      ["Script", "weapons.gd", "swing"],
      "tutorials/math/vector_math.html",
      [
        [
          "Put each broom onto a circle. TAU divided by their number keeps them equally far apart.",
          script("weapons.gd", "swing"),
          code("5-s1", "weapons.gd", "func swing", "picture.rotation"),
        ],
        [
          "Hit with strength for each second, and not for each picture.",
          script("weapons.gd", "swing"),
          code("5-s1", "weapons.gd", "# Strength for each second", "delta)"),
        ],
        ["Run the scene, and take the broom.", RUN],
      ],
      "Let the brooms go nearer and further with a sine. What does this change for you?",
      [
        ["All brooms are at the same place.", "i has to be part of the angle."],
        [
          "On a fast computer, brooms are much stronger.",
          "Multiply with delta.",
        ],
      ],
    ),
    quiz(
      "Five brooms circle around Mia. How many degrees are between two of them?",
      "72",
      ["60", "90"],
      "360 divided by 5.",
      1,
    ),
  ),
  task(
    [
      "Splash",
      "Send a ring of soap outwards every 2.5 seconds.",
      "When they stand around you from all sides, you need something that works in all directions. And it makes you count: three, two, one …",
      "A ring that runs through the crowd.",
    ],
    guide(
      "make_splash",
      ["Script", "weapons.gd", "make_splash"],
      CLASS + "line2d.html",
      [
        [
          "Hit everybody in a large circle with sweep.",
          script("weapons.gd", "make_splash"),
          code("5-s2", "weapons.gd", "func make_splash", "splash.strength)"),
        ],
        [
          "Draw the ring with 40 points, let it grow, and remove it.",
          script("weapons.gd", "make_splash"),
          code("5-s2", "weapons.gd", "var circle", "queue_free"),
        ],
        ["Run the scene, and take the splash.", RUN],
      ],
      "Let the splash push bunnies away, too. Is this better for you, or worse?",
      [
        [
          "The ring is a line with an end.",
          "closed joins the last point with the first one.",
        ],
        [
          "The ring is larger than what it hits.",
          "Draw it with the same radius that you give to sweep.",
        ],
      ],
    ),
    quiz(
      "You have three weapons: far, near, and all around. Which fourth one would be boring?",
      "One that does the same as the bubbles, only with more points",
      [
        "One that only works behind Mia",
        "One that gets stronger when she stands still",
      ],
      "Each weapon should change how you walk.",
      2,
    ),
  ),
  task(
    [
      "Quick ones and fat ones",
      "Let new kinds come as time goes by.",
      "Just when you feel safe, something comes that is faster than your habits. This is what keeps three minutes exciting.",
      "Yellow and blue dust.",
    ],
    guide(
      "choose_kind",
      ["Script", "main.gd", "choose_kind"],
      CLASS + "dictionary.html",
      [
        [
          "Read dust.gd, and let swarm.gd take its numbers from there.",
          script("dust.gd", "KINDS"),
          code("6-s1", "dust.gd", "const KINDS", "}"),
        ],
        [
          "In main.gd, put each kind into a bag, as often as it should come, and draw one.",
          script("main.gd", "choose_kind"),
          code("6-s1", "main.gd", "func choose_kind", "pick_random"),
        ],
        ["Run the scene, and hold out for more than a minute.", RUN],
      ],
      "Invent a fourth kind for minute two. It should ask for another way of walking, and not only have more health.",
      [
        [
          "Quick ones come from the beginning.",
          "from is counted in minutes, and time in seconds.",
        ],
        [
          "The quick ones run in front of the crowd, and are harmless.",
          "Let several of them come at once.",
        ],
      ],
    ),
    quiz(
      "In the bag are 6 bunnies, 3 quick ones and 2 fat ones. How likely is a fat one?",
      "2 out of 11",
      ["2 out of 6", "1 out of 3"],
      "All together, there are 11.",
      1,
    ),
  ),
  task(
    [
      "Three hundred at once",
      "Sort everybody into cells, so that each one only looks at its neighbors.",
      "The crowd is the star of this game. If 100 bunnies make it stutter, there is no game. So this is the most important code in it.",
      "200 more, and it still runs smoothly.",
    ],
    guide(
      "near",
      ["Script", "swarm.gd", "near"],
      "tutorials/performance/general_optimization.html",
      [
        [
          "In swarm.gd, sort all bunnies into cells of 80 pixels, once in each picture.",
          script("swarm.gd", "sort_into_cells"),
          code("6-s2", "swarm.gd", "func sort_into_cells", "append(one)"),
        ],
        [
          "near gives only who is in the cells around a place. Use it instead of all.",
          script("swarm.gd", "near"),
          code("6-s2", "swarm.gd", "func near", "return found"),
        ],
        ["In main.gd, stop at 350, and run the scene.", RUN],
      ],
      "Print Engine.get_frames_per_second() with and without cells, with 300 bunnies. Write both numbers down.",
      [
        [
          "Large ones are not hit at their edge.",
          "Look a little further than the radius. The fat ones are 32 pixels wide on each side.",
        ],
        [
          "It is hardly faster.",
          "If all stand in one cell, nothing is won. Smaller cells help, or more distance.",
        ],
      ],
      "With 350 bunnies, our computer needed about 5 milliseconds for a picture. For 60 pictures in a second, there are 16.",
    ),
    quiz(
      "300 bunnies, and each has about 10 neighbors in the cells around it. How many comparisons are this?",
      "About 3,000",
      ["About 90,000", "About 300"],
      "Without cells, it is 300 times 300.",
      1,
    ),
  ),
  task(
    [
      "The king of dust",
      "Let a large enemy come after two and a half minutes.",
      "A round needs something to look forward to, and to be afraid of. When he comes, you see what your gifts were worth.",
      "“The king of dust!”",
    ],
    guide(
      "king_came",
      ["Script", "main.gd", "come"],
      BASICS,
      [
        [
          "In swarm.gd, give the king his own numbers, and tell when he is gone.",
          script("swarm.gd", "add"),
          code("7-s1", "swarm.gd", "var data: Dictionary"),
        ],
        [
          "In main.gd, let him come once, with words on the screen.",
          script("main.gd", "come"),
          code("7-s1", "main.gd", "if time > 150.0", "king of dust"),
        ],
        ["Run the scene, and face him.", RUN],
      ],
      "Give him a habit: each five seconds, he stands still for one. What can players do with it?",
      [
        ["Ten kings come.", "king_came has to be set at once."],
        [
          "The bubbles never hit him, because others are nearer.",
          "This is his strength. Brooms and splash reach him, or a way around the crowd.",
        ],
      ],
    ),
    quiz(
      "Why does the king come at a fixed time, and not by chance?",
      "Players can prepare for him",
      ["Chance needs too much time", "So that nobody meets him"],
      "The clock becomes exciting when you know what it brings.",
      1,
    ),
  ),
  task(
    [
      "A flash of light",
      "Show each hit, and keep it short.",
      "In a crowd of hundreds, you must see at once: does it work? A flash of 0.15 seconds says yes, and is gone before the next one.",
      "White dust for a moment.",
    ],
    guide(
      "flash",
      ["Script", "swarm.gd", "flash"],
      CLASS + "tween.html",
      [
        [
          "In swarm.gd, light up who was hit, and bring the color back.",
          script("swarm.gd", "flash"),
          code("7-s2", "swarm.gd", "func flash", "Vector2.ONE"),
        ],
        [
          "In main.gd, let the camera tremble while Mia is hurt.",
          script("main.gd", "_process"),
          code("7-s2", "main.gd", "shake = move_toward", "$Camera.offset"),
        ],
        ["Run the scene, and look closely.", RUN],
      ],
      "Turn both off, and play for two minutes. Then turn them on again. What did you miss?",
      [
        [
          "Error: previously freed instance.",
          "Make the tween with the picture itself. Then it ends together with it.",
        ],
        [
          "The brooms make everything white all the time.",
          "They hit in each picture. Flash only when the last flash is over.",
        ],
      ],
    ),
    quiz(
      "300 enemies are hit in a second, and each hit plays a loud sound. What is the best change?",
      "Let only a few sounds play at the same time",
      ["Make the sounds longer", "Give each enemy its own sound"],
      "Less is easier to understand here.",
      1,
    ),
  ),
  task(
    [
      "How long?",
      "End the round, and show the time.",
      "“Four minutes twelve!” This is how people talk about these games. So the clock is always there, and largest at the end.",
      "1:39, 84 swept.",
    ],
    guide(
      "finish",
      ["Script", "main.gd", "finish"],
      CLASS + "scenetree.html",
      [
        [
          "Write finish, for both ends: the king is gone, or Mia is tired.",
          script("main.gd", "finish"),
          code("8-s1", "main.gd", "func finish", "End.show"),
        ],
        [
          "Connect the button with again in _ready. again ends the pause first.",
          script("main.gd", "again"),
          code("8-s1", "main.gd", "func again", "reload_current_scene"),
        ],
        ["Run the scene, and play a whole round.", RUN],
      ],
      "Also show which weapon has swept the most. What would players do with it in the next round?",
      [
        [
          "After “Once more”, everything stands still.",
          "The pause belongs to the tree, and not to the scene. End it before you load.",
        ],
        [
          "An error in the moment when the king goes.",
          "finish is called in the middle of a loop over the list. call_deferred waits until the loop is over.",
        ],
      ],
    ),
    quiz(
      "How do you write 99 seconds as minutes and seconds?",
      "1:39",
      ["1:99", "0:99"],
      "99 by 60 is 1, and 39 are left.",
      1,
    ),
  ),
  task(
    [
      "Stronger for ever",
      "Turn swept dust into coins, and buy something that stays.",
      "A lost round that brings nothing makes you tired. A lost round with 30 coins makes you say: one more, now with better soap.",
      "More health: 20",
    ],
    guide(
      "buy",
      ["Script", "main.gd", "buy"],
      "tutorials/io/saving_games.html",
      [
        [
          "At the end, turn ten bunnies into a coin, and save.",
          script("main.gd", "finish"),
          code("8-s2", "main.gd", "var coins := int", "show_shop()"),
        ],
        [
          "Write price and buy. Each purchase makes the next one dearer, and _ready uses what was bought.",
          script("main.gd", "buy"),
          code("8-s2", "main.gd", "func price", "show_shop()"),
        ],
        ["Run the scene, play, buy, and play again.", RUN],
      ],
      "After how many rounds does your sister win against the king? Should this be five, or fifty?",
      [
        [
          "The shop is empty after a start.",
          "Save after each purchase, and not only at the end of a round.",
        ],
        [
          "After ten rounds, the game is too easy.",
          "Let prices grow faster, or let more dust come with each victory.",
        ],
      ],
      "In our test, a program that only dodges and gathers won against the king without buying anything. So skill is enough, and coins help everybody else.",
    ),
    quiz(
      "More health costs 10, then 20, then 30. What do three of them cost together?",
      "60",
      ["30", "90"],
      "10 plus 20 plus 30.",
      1,
    ),
  ),
];

export default lessonsOf("survivor-game-in-godot", tasks);
