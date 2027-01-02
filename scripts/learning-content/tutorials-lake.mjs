// Tutorials: Fishing Game in Godot. Shorthand is documented in common.mjs and kit.mjs.
// Every step was done in Godot 4.8 on 2 January 2027 and filmed (scripts/videos/godot).
// The videos show the same steps in the same order.
import { lessonsOf, quiz } from "./code-lessons.mjs";
import { CLASS, guide, kit, RUN, script, tree } from "./kit.mjs";
import * as c from "./lake.mjs";

const { code, task } = kit(
  c,
  "You know variables, functions and arrays, for example from GDScript for Beginners",
);
const BASICS = "tutorials/scripting/gdscript/gdscript_basics.html";

const tasks = [
  task(
    [
      "Charge and throw",
      "Give the game three states, and throw with one key.",
      "Fishing is a row of moments: charge, fly, wait, bite, pull. If the game always knows in which one it is, the same key can mean something else each time.",
      "A bobber that flies over the lake.",
    ],
    guide(
      "State",
      ["Script", "main.gd", "State"],
      BASICS,
      [
        [
          "Select Main, and attach a script. Write the states as an enum.",
          tree("Main"),
          code("1-s1", "main.gd", "enum State"),
        ],
        [
          "In _process, do only what belongs to the state. pingpong lets the power go up and down.",
          script("main.gd", "_process"),
          code("1-s1", "main.gd", "match state", "velocity * delta"),
        ],
        [
          "Press to charge, and let go to throw.",
          script("main.gd", "_unhandled_input"),
          code("1-s1", "main.gd", "func _unhandled_input", "cast()"),
        ],
        ["Run the scene, and throw two times.", RUN],
      ],
      "Draw the three states on paper, with an arrow for each way from one to another.",
      [
        [
          "The bar stays full.",
          "pingpong needs a time that goes on. Set it to 0 when you begin to charge.",
        ],
        [
          "Space throws again while the bobber flies.",
          "Ask for the state READY before you begin to charge.",
        ],
      ],
    ),
    quiz(
      "What is an enum good for here?",
      "Names for the states, so that each typing mistake is found",
      ["It makes the game faster", "It keeps several states at the same time"],
      "State.REDAY is an error at once. The text “reday” would be found much later.",
      1,
    ),
  ),
  task(
    [
      "A line on the water",
      "Let the bobber float, and draw the line.",
      "Waiting is the heart of fishing. So the picture has to be beautiful when nothing happens.",
      "A soft curve, and small waves.",
    ],
    guide(
      "draw_polyline",
      ["Script", "main.gd", "_draw"],
      "tutorials/math/beziers_and_curves.html",
      [
        [
          "When the bobber reaches the water, change the state to WAITING. There it goes up and down with a sine.",
          script("main.gd", "_process"),
          code("1-s2", "main.gd", "if $Bobber.position.y >= WATER", "sin(time"),
        ],
        [
          "Draw a curve from the rod to the bobber. Its middle point hangs lower.",
          script("main.gd", "_draw"),
          code("1-s2", "main.gd", "func _draw", "draw_polyline"),
        ],
        ["Run the scene, throw, and bring it back.", RUN],
      ],
      "Write 150 instead of 40 for deep. What does the line tell you now?",
      [
        ["The line stays where it was.", "Call queue_redraw in each step."],
        [
          "The bobber jumps when it lands.",
          "The sine begins somewhere. Set time to 0 if it bothers you.",
        ],
      ],
    ),
    quiz(
      "A curve is made of 17 points. What would change with 3 points?",
      "You would see a corner in the line",
      ["The line would be shorter", "The line would be thinner"],
      "Between the points, the line is straight.",
      1,
    ),
  ),
  task(
    [
      "Somebody lives there",
      "Let fish swim through the lake.",
      "A lake without fish is a picture. Shadows that come and go make you want to throw right there.",
      "Four fish with four speeds.",
    ],
    guide(
      "pick_random",
      ["Script", "fish.gd", "_ready"],
      CLASS + "array.html",
      [
        [
          "All fish share fish.gd. Give each one a speed and a direction of its own.",
          script("fish.gd", "_ready"),
          code("2-s1", "fish.gd", "speed = randf_range"),
        ],
        [
          "Turn around at the edge of the lake.",
          script("fish.gd", "_process"),
          code("2-s1", "fish.gd", "position.x += speed", "flip_h"),
        ],
        ["Run the scene, and watch.", RUN],
      ],
      "Let the fish go up and down a little with a sine. Which ones need it, large or small ones?",
      [
        [
          "A fish trembles at the edge.",
          "Put it back into the lake with clampf before you turn it around.",
        ],
        [
          "All fish swim backwards.",
          "Your picture looks to the left. Turn the question for flip_h around.",
        ],
      ],
    ),
    quiz(
      "What does [-1, 1].pick_random() give?",
      "-1 or 1, and each of them half of the time",
      ["A number between -1 and 1", "Always -1 first, and then 1"],
      "It takes one thing out of the list.",
      3,
    ),
  ),
  task(
    [
      "Curious",
      "Let a fish that is near swim to the bobber.",
      "This is the first time that the lake answers you. A shadow turns around, and your heart beats faster.",
      "A guest below the bobber.",
    ],
    guide(
      "goal",
      ["Script", "fish.gd", "goal"],
      "tutorials/math/vector_math.html",
      [
        [
          "In fish.gd, swim to a goal when there is one. shy counts the seconds without interest.",
          script("fish.gd", "_process"),
          code("2-s2", "fish.gd", "if goal != null", "return"),
        ],
        [
          "In main.gd, look for the first fish that is near enough.",
          script("main.gd", "attract"),
          code("2-s2", "main.gd", "func attract", "+ Vector2(0, 30)"),
        ],
        ["Run the scene, and throw near a shadow.", RUN],
      ],
      "Should all fish come, or only one? Try both, and watch the lake.",
      [
        [
          "The fish comes back at once after I pulled the line in.",
          "Set shy when the guest leaves.",
        ],
        [
          "Error: Invalid access on a null value.",
          "Ask whether there is a guest before you use it.",
        ],
      ],
    ),
    quiz(
      "Why does goal have no type?",
      "It is a place, or nothing at all",
      ["Types are not allowed in fish.gd", "So that the fish swims faster"],
      "A Vector2 cannot be null.",
      2,
    ),
  ),
  task(
    [
      "It bites!",
      "Give the player a short moment to answer.",
      "After a long quiet time, one tenth of a second decides. This change from slow to fast is what people love about fishing.",
      "“!”",
    ],
    guide(
      "BITE",
      ["Script", "main.gd", "strike"],
      BASICS,
      [
        [
          "Add the state BITE. The bobber goes under, and a timer runs.",
          script("main.gd", "_process"),
          code("3-s1", "main.gd", "State.BITE:", "back()"),
        ],
        [
          "In this state, Space hooks the fish.",
          script("main.gd", "_unhandled_input"),
          code("3-s1", "main.gd", 'say("Hooked!")'),
        ],
        ["Run the scene. Be too slow once, and then be fast.", RUN],
      ],
      "Measure your own reaction. How many tenths of a second did you need?",
      [
        [
          "I never get it.",
          "0.7 seconds is short for some people. Make it a number that can be changed in the options.",
        ],
        [
          "The bobber goes under, but nothing else happens.",
          "strike has to set the timer, or the moment is over at once.",
        ],
      ],
    ),
    quiz(
      "The timer is 0.7. A player reacts after 0.25 seconds. How much time was left?",
      "0.45 seconds",
      ["0.25 seconds", "0.95 seconds"],
      "0.7 minus 0.25.",
      1,
    ),
  ),
  task(
    [
      "Nibbles",
      "Let the fish touch the bobber before it really bites.",
      "If each movement is a bite, you can press without looking. If some are not, you have to watch, and to trust yourself.",
      "A bobber that trembles, and trembles, and …",
    ],
    guide(
      "nibbles",
      ["Script", "main.gd", "nibble_or_bite"],
      "tutorials/math/random_number_generation.html",
      [
        [
          "When the guest arrives, throw dice: 0 to 3 nibbles. After the last one, it bites.",
          script("main.gd", "nibble_or_bite"),
          code("3-s2", "main.gd", "func nibble_or_bite", "+= 7.0"),
        ],
        [
          "Who presses too early frightens it away.",
          script("main.gd", "_unhandled_input"),
          code("3-s2", "main.gd", "if nibbles >= 0", "Too early"),
        ],
        ["Run the scene, and wait for the real bite.", RUN],
      ],
      "Make the nibbles deeper, until you take one for a bite. Where is the border between exciting and unfair?",
      [
        [
          "It bites at once, each time.",
          "nibbles has to be -1 before a guest arrives. Set it back in back().",
        ],
        [
          "Nibbles cannot be seen.",
          "7 pixels for a tenth of a second is little. Try 10.",
        ],
      ],
    ),
    quiz(
      "randi_range(0, 3) is thrown. How often does the fish bite without any nibble?",
      "Once in four times",
      ["Once in three times", "Never"],
      "0, 1, 2 and 3 are four results.",
      1,
    ),
  ),
  task(
    [
      "Pull",
      "Bring the fish to the pier without breaking the line.",
      "Two numbers that fight each other are enough for a game: how near the fish is, and how tight the line is. What helps one of them hurts the other.",
      "Caught!",
    ],
    guide(
      "tension",
      ["Script", "main.gd", "pull"],
      CLASS + "progressbar.html",
      [
        [
          "Write pull. Holding Space brings the fish nearer and the tension up.",
          script("main.gd", "pull"),
          code("4-s1", "main.gd", "var reeling", "way -="),
        ],
        [
          "At 1, the line breaks. When way is 0, the fish is yours.",
          script("main.gd", "pull"),
          code("4-s1", "main.gd", "if tension >= 1.0", "land()"),
        ],
        ["Run the scene. Pull, rest, and pull.", RUN],
      ],
      "How long does it take at best? Work it out: way falls by 0.3 in a second.",
      [
        [
          "I hold Space all the time, and still win.",
          "Then the tension grows too slowly, compared with the way. The next task helps, too.",
        ],
        [
          "The bar is always full.",
          "max_value of the ProgressBar has to be 1, and step small.",
        ],
      ],
    ),
    quiz(
      "What makes these two numbers a game?",
      "The player has to weigh them against each other",
      ["Both of them always grow", "Nobody can see them"],
      "Without a price, holding the key would always be right.",
      1,
    ),
  ),
  task(
    [
      "It fights back",
      "Let the fish pull in a rhythm, so that the player has to let go.",
      "A fish that only follows is a shopping bag. One that fights is an opponent, and you will remember it.",
      "“The line broke!”",
    ],
    guide(
      "fighting",
      ["Script", "main.gd", "pull"],
      "tutorials/math/vector_math.html",
      [
        [
          "A sine decides when it fights. Then the tension grows much faster.",
          script("main.gd", "pull"),
          code("4-s2", "main.gd", "var strength", "way +="),
        ],
        [
          "Let the bobber tremble while it fights, so that it can be seen.",
          script("main.gd", "pull"),
          code("4-s2", "main.gd", "if fighting else 0.0"),
        ],
        [
          "Run the scene. Hold Space all the time once, and then watch the bobber.",
          RUN,
        ],
      ],
      "Close your eyes while you pull. Could a sound tell you when to let go?",
      [
        [
          "Nobody can win any more.",
          "Look at the breaks. The fish has to rest longer than it fights.",
        ],
        [
          "I cannot see when it fights.",
          "Show it in two ways at least, such as trembling and a color.",
        ],
      ],
      "We let a program fish in two ways. One watched the bobber, and caught each fish. The other one only held the key, and the line broke each time.",
    ),
    quiz(
      "sin(time * 2.5) > 0.2 is true for a part of the time. What changes with 0.8?",
      "The fish fights for a shorter time",
      ["The fish fights more strongly", "The fish fights all the time"],
      "A sine is above 0.8 only near its top.",
      2,
    ),
  ),
  task(
    [
      "A file for each kind",
      "Make a resource for a kind of fish, and load five of them.",
      "With resources, a new fish needs no code. Somebody who draws, or plans the game, can make one in the inspector.",
      "Minnow, perch, carp, pike and eel.",
    ],
    guide(
      "FishKind",
      ["Script", "fish_kind.gd"],
      "tutorials/scripting/resources.html",
      [
        [
          "Read fish_kind.gd. It extends Resource, and each @export is a field.",
          script("fish_kind.gd"),
          code(
            "5-s1",
            "fish_kind.gd",
            "@export var title",
            "@export var strength",
          ),
        ],
        [
          "Open pike.tres, and look at the inspector. In fish.gd, take the picture from the kind.",
          "FileSystem ▸ pike.tres",
          code("5-s1", "fish.gd", "texture = kind.picture", "modulate"),
        ],
        [
          "In main.gd, load all kinds, and put five fish into the lake.",
          script("main.gd", "add_fish"),
          code("5-s1", "main.gd", "func add_fish", "add_child"),
        ],
        ["Run the scene, and catch one.", RUN],
      ],
      "Make a sixth kind: copy perch.tres, change its name and strength, and add it to KINDS.",
      [
        [
          "Godot does not know FishKind.",
          "class_name has to stand in fish_kind.gd, and the file must be saved.",
        ],
        [
          "All pikes get stronger when I change one.",
          "A resource is shared. What belongs to one fish, such as its length, lives in fish.gd.",
        ],
      ],
    ),
    quiz(
      "Where does the strength of all pikes belong?",
      "In pike.tres",
      ["In each single fish", "In main.gd, in a long if"],
      "It is the same for all of them.",
      1,
    ),
  ),
  task(
    [
      "Rare and common",
      "Choose kinds by chance, but not all equally often.",
      "If everything is rare, nothing is. A pike is exciting because nine minnows came before.",
      "“Pike, 97 cm!”",
    ],
    guide(
      "choose_kind",
      ["Script", "main.gd", "choose_kind"],
      "tutorials/math/random_number_generation.html",
      [
        [
          "In main.gd, add up all parts, and throw one number. Go along the strip until it is used up.",
          script("main.gd", "choose_kind"),
          code("5-s2", "main.gd", "func choose_kind", "return here[0]"),
        ],
        [
          "In fish.gd, give each fish a length, and make its shadow as large.",
          script("fish.gd", "_ready"),
          code("5-s2", "fish.gd", "length = randf_range", "scale ="),
        ],
        ["Run the scene, and catch some.", RUN],
      ],
      "Work out how often a pike comes: its part, divided by all parts.",
      [
        [
          "One kind never comes.",
          "Compare with <= 0. With < 0, the last part is lost.",
        ],
        [
          "The shadows are all the same size.",
          "lerpf needs a number between 0 and 1. Take away small before you divide.",
        ],
      ],
    ),
    quiz(
      "The parts are 10, 6, 4, 2 and 3. How often does the kind with 2 come?",
      "Two times out of 25",
      ["Two times out of 10", "Once in five times"],
      "All parts together are 25.",
      2,
    ),
  ),
  task(
    [
      "The moment after",
      "Show the fish on a card, and say whether it is new.",
      "You have waited, and fought. Now the game has to celebrate with you, for two seconds at least.",
      "Carp, 58 cm. New!",
    ],
    guide(
      "show_card",
      ["Script", "main.gd", "show_card"],
      CLASS + "dictionary.html",
      [
        [
          "Add the state SHOWING, and write show_card.",
          script("main.gd", "show_card"),
          code("6-s1", "main.gd", "func show_card", "Title.text"),
        ],
        [
          "Compare with the longest one until now, and keep the longer one.",
          script("main.gd", "show_card"),
          code("6-s1", "main.gd", "$Screen/Card/News.text", "Card.show"),
        ],
        ["Run the scene, and catch one.", RUN],
      ],
      "What would you like to hear in this moment? Write down a sound for a new one, and another one for a record.",
      [
        [
          "The card disappears at once.",
          "Space is still held from pulling. Ask for a new press, and not for a held key.",
        ],
        [
          "It always says: New!",
          "Read the old value before you write the new one.",
        ],
      ],
    ),
    quiz(
      'What does caught.get("Eel", 0.0) give when there is no eel?',
      "0.0",
      ["An error", "The last fish"],
      "The second value is the answer when the key is missing.",
      2,
    ),
  ),
  task(
    [
      "The book of the lake",
      "Show all kinds on pages, and hide what nobody has seen yet.",
      "A dark shape with a question mark is a promise. People play for weeks to fill the last page.",
      "Two pages full, and three to go.",
    ],
    guide(
      "GridContainer",
      ["Script", "main.gd", "show_book"],
      "tutorials/ui/gui_containers.html",
      [
        [
          "Write show_book. It empties the grid, and makes a page for each kind.",
          script("main.gd", "show_book"),
          code("6-s2", "main.gd", "func show_book", "var page"),
        ],
        [
          "Is the kind known? Then show name and length. If not, paint the picture dark.",
          script("main.gd", "show_book"),
          code("6-s2", "main.gd", "var known", "icon_normal_color"),
        ],
        ["Run the scene, and press B.", RUN],
      ],
      "Add a hint to a page that is unknown, such as “at night”. How much should it tell?",
      [
        [
          "Each time I press B, there are more pages.",
          "Take the old ones away first.",
        ],
        [
          "The pages lie on top of each other.",
          "They have to be children of the GridContainer. It gives them their places.",
        ],
      ],
    ),
    quiz(
      "Who decides where a page lies?",
      "The GridContainer",
      ["Each page itself", "The order in the file system"],
      "You only say how many columns there are.",
      1,
    ),
  ),
  task(
    [
      "Day and night",
      "Let time pass, and let each kind have its hours.",
      "The same lake is another one at night. This doubles your game, and costs one line.",
      "Eels in the dark.",
    ],
    guide(
      "filter",
      ["Script", "main.gd", "choose_kind"],
      CLASS + "array.html",
      [
        [
          "Write pass_time: the clock, the light, and one new fish in each hour.",
          script("main.gd", "pass_time"),
          code("7-s1", "main.gd", "func pass_time", "add_fish()"),
        ],
        [
          "In choose_kind, keep only the kinds that are awake now.",
          script("main.gd", "choose_kind"),
          code("7-s1", "main.gd", "var here"),
        ],
        ["Run the scene, and wait for the evening.", RUN],
      ],
      "Look at the hours in the five files. At which time can you meet the most kinds?",
      [
        [
          "The lake gets empty.",
          "For each fish that goes, another one has to come.",
        ],
        ["The fish on my line disappears.", "Never remove the guest."],
      ],
    ),
    quiz(
      "An eel is there from 0 to 7. It is 23:00. Can it come?",
      "No, only one hour later",
      ["Yes, because it is dark", "Yes, but it is smaller"],
      "For 22 to 7, you would need two parts: from 22 to 24, and from 0 to 7.",
      1,
    ),
  ),
  task(
    [
      "Three baits",
      "Let each kind love one bait.",
      "Now there is something to find out. Players write lists, tell their friends, and feel like real anglers.",
      "Worm for the pike?",
    ],
    guide(
      "reach",
      ["Script", "main.gd", "attract"],
      BASICS,
      [
        [
          "Choose a bait with the keys 1 to 3, while the line is not in the water.",
          script("main.gd", "_unhandled_input"),
          code("7-s2", "main.gd", "bait = event.keycode", "Bait.text"),
        ],
        [
          "Who loves the bait comes from far away. Others have to be very near.",
          script("main.gd", "attract"),
          code("7-s2", "main.gd", "var reach"),
        ],
        ["Run the scene, and try all three.", RUN],
      ],
      "Do not tell anybody which bait fits. How long do your players need to find out?",
      [
        ["The bait changes while I wait.", "Ask for the state READY."],
        [
          "No bait seems to matter.",
          "Make the difference larger. 260 and 90 can be felt, and 180 and 160 cannot.",
        ],
      ],
    ),
    quiz(
      "Why do other kinds still come, when they are very near?",
      "So that the wrong bait is worse, but not useless",
      ["Because fish cannot see baits", "To make the code shorter"],
      "Small surprises keep a quiet game alive.",
      3,
    ),
  ),
  task(
    [
      "Nothing is lost",
      "Save the book with each catch.",
      "A book that took three evenings must never be empty. So do not wait for the end to save it.",
      "The same pages tomorrow.",
    ],
    guide(
      "JSON",
      ["Script", "main.gd", "_ready"],
      "tutorials/io/saving_games.html",
      [
        [
          "Write the book into a file at the end of show_card.",
          script("main.gd", "show_card"),
          code("8-s1", "main.gd", "FileAccess.open"),
        ],
        [
          "Read it in _ready, when there is one.",
          script("main.gd", "_ready"),
          code("8-s1", "main.gd", "if FileAccess.file_exists", "caught = JSON"),
        ],
        ["Run the scene, catch a fish, and run it again.", RUN],
      ],
      "Open the file in a text editor. Where is it? Project ▸ Open User Data Folder shows it.",
      [
        [
          "The book is empty after a start.",
          "Reading comes after writing in your head, but before it in the game. Look at the path in both places.",
        ],
        [
          "I renamed a fish, and its page is empty.",
          "The title is the key. For a large game, use a short name that never changes.",
        ],
      ],
    ),
    quiz(
      "Why is the book saved at each catch, and not when the game is closed?",
      "A crash or an empty battery cannot take it away",
      ["Files can be written only once", "Closing would take too long"],
      "Save when something important has happened.",
      1,
    ),
  ),
  task(
    [
      "The moonfish",
      "Keep one last secret for those who have filled the book.",
      "At the end of a quiet game, there should be wonder. Somebody who has found everything gets one more shadow, and it is larger than all others.",
      "“The lake has no more secrets.”",
    ],
    guide(
      "LEGEND",
      ["Script", "main.gd", "LEGEND"],
      "tutorials/scripting/resources.html",
      [
        [
          "When the book is full, let choose_kind give the moonfish from time to time.",
          script("main.gd", "choose_kind"),
          code(
            "8-s2",
            "main.gd",
            "if caught.size() == KINDS.size()",
            "return LEGEND",
          ),
        ],
        [
          "Show a sixth page, and special words on the card.",
          script("main.gd", "show_card"),
          code("8-s2", "main.gd", "if fish.kind == LEGEND", "secrets"),
        ],
        ["Run the scene, and fill your book.", RUN],
      ],
      "Should the sixth page be visible from the beginning? Ask two people, and listen to their reasons.",
      [
        [
          "The moonfish comes too early.",
          "Its often has to be 0, so that only the question for the full book brings it.",
        ],
        [
          "After the moonfish, it never comes again.",
          "Then the book has six pages. Compare with >= if it should come back.",
        ],
      ],
      "In our test with a full book, the moonfish came 13 times out of 40 new fish.",
    ),
    quiz(
      "randf() < 0.4 is asked for each new fish. What can players expect with a full book?",
      "The moonfish comes soon, but nobody knows when",
      [
        "It comes with the next fish for sure",
        "It comes after exactly four fish",
      ],
      "Chance keeps the last moment exciting.",
      1,
    ),
  ),
];

export default lessonsOf("fishing-game-in-godot", tasks);
