// Tutorials: Idle Game in Godot. Shorthand is documented in common.mjs and kit.mjs.
// Every step was done in Godot 4.8 on 2 January 2027 and filmed (scripts/videos/godot).
// The videos show the same steps in the same order.
import { lessonsOf, quiz } from "./code-lessons.mjs";
import * as c from "./glow.mjs";
import { CLASS, guide, kit, RUN, script, tree } from "./kit.mjs";

const { code, task } = kit(
  c,
  "You know variables, functions and dictionaries, for example from GDScript for Beginners",
);
const BASICS = "tutorials/scripting/gdscript/gdscript_basics.html";
const SCOPE = "classes/class_@globalscope.html";
const SAVING = "tutorials/io/saving_games.html";

const tasks = [
  task(
    [
      "A lantern in the dark",
      "Count light with each click on the lantern.",
      "One button and one number. This is the smallest game in the world, and with each task it becomes a little harder to stop.",
      "1, 2, 3, 4 …",
    ],
    guide(
      "earn",
      ["Script", "main.gd", "earn"],
      "getting_started/step_by_step/signals.html",
      [
        [
          "Select Main, and attach a script. Connect the lantern with click.",
          tree("Main"),
          code("1-s1", "main.gd", "func _ready", "show_all()"),
        ],
        [
          "Write earn. All light of this game goes through it, from now on.",
          script("main.gd", "earn"),
          code("1-s1", "main.gd", "func earn", "earn(sum)"),
        ],
        ["Run the scene, and click on the lantern.", RUN],
      ],
      "Let every tenth click give ten light. Where do you write this?",
      [
        [
          "Nothing happens when I click.",
          "A picture that lies over the lantern can catch the mouse. Its mouse filter has to be Ignore.",
        ],
        ["The number shows 1.0.", "%d writes a number without a point."],
      ],
    ),
    quiz(
      "Why does click call earn, and does not write light += 1 itself?",
      "Later, every light can be counted in one place",
      ["Only functions can add numbers", "So that the click is slower"],
      "Stars will need all light together.",
      1,
    ),
  ),
  task(
    [
      "A click that feels good",
      "Let the lantern jump, and let a number fly up.",
      "You will click hundreds of times. A little movement makes the difference between work and play.",
      "+1, and it flies away.",
    ],
    guide(
      "float_up",
      ["Script", "main.gd", "float_up"],
      CLASS + "tween.html",
      [
        [
          "Make the lantern smaller for a moment. It grows from its middle.",
          script("main.gd", "click"),
          code("1-s2", "main.gd", "$Lantern.pivot_offset", "float_up("),
        ],
        [
          "Write float_up. It makes a label that flies up, fades, and removes itself.",
          script("main.gd", "float_up"),
          code("1-s2", "main.gd", "func float_up", "queue_free"),
        ],
        ["Run the scene, and click quickly.", RUN],
      ],
      "Write 2 instead of 0.12 for the time of the lantern. Why does it feel so heavy?",
      [
        [
          "The lantern jumps to the left.",
          "It shrinks to its corner. Set pivot_offset to half of its size.",
        ],
        [
          "The game gets slower after a while.",
          "The labels stay there, and cannot be seen. queue_free removes them.",
        ],
      ],
    ),
    quiz(
      "Why does each number start at a random place?",
      "So that quick clicks do not cover each other",
      ["Labels cannot stand twice at one place", "To make clicking harder"],
      "Ten numbers at one place look like one.",
      1,
    ),
  ),
  task(
    [
      "The first glowworm",
      "Buy a worm that gives light without a click.",
      "You take your hand from the mouse, and the number still grows. In this moment, your toy becomes an idle game.",
      "0.5 in a second.",
    ],
    guide(
      "per_second",
      ["Script", "main.gd", "per_second"],
      "tutorials/scripting/idle_and_physics_processing.html",
      [
        [
          "Write per_second. It adds up what all helpers give.",
          script("main.gd", "per_second"),
          code("2-s1", "main.gd", "func per_second", "return sum"),
        ],
        [
          "Earn this times delta in each picture, and write buy.",
          script("main.gd", "buy"),
          code("2-s1", "main.gd", "func buy", "+= 1"),
        ],
        ["Run the scene, and buy your first worm.", RUN],
      ],
      "Leave out delta for a moment. How rich are you after ten seconds?",
      [
        [
          "I can buy without having enough.",
          "Return at once when light is smaller than the price.",
        ],
        [
          "Nothing grows with one worm.",
          "It gives 0.5 in a second. Wait for two seconds, and look at the number again.",
        ],
      ],
    ),
    quiz(
      "A worm gives 0.5 light in a second. How much is it in one picture, at 50 pictures per second?",
      "0.01",
      ["0.5", "25"],
      "0.5 times 0.02 seconds.",
      1,
    ),
  ),
  task(
    [
      "15 percent more",
      "Let each worm cost more than the one before.",
      "The first worms are quick presents, and the thirtieth is a big decision. One small number, 1.15, does all of this.",
      "10, 12, 14, 16 …",
    ],
    guide(
      "price_of",
      ["Script", "main.gd", "price_of"],
      SCOPE,
      [
        [
          "Multiply the first price with 1.15, once for each worm that you have.",
          script("main.gd", "price_of"),
          code("2-s2", "main.gd", "func price_of", "pow("),
        ],
        [
          "Write the price on the button. ceilf gives the next whole number.",
          script("main.gd", "show_all"),
          code("2-s2", "main.gd", "button.text"),
        ],
        ["Run the scene. Buy five worms, and watch the price.", RUN],
      ],
      "Write 1.5, and then 1.02. How long does each game stay exciting?",
      [
        [
          "I have exactly 12 light, and cannot buy for 12.",
          "The real price is 11.5 or 13.2, and not whole. ceilf writes the next whole number on the button.",
        ],
        [
          "The price falls.",
          "A number below 1 gets smaller when you multiply it with itself.",
        ],
      ],
    ),
    quiz(
      "pow(1.15, 0) is 1. What does this mean for the first worm?",
      "It costs exactly the first price",
      ["It is free", "It costs 15 percent more"],
      "You have none yet, so nothing has grown.",
      1,
    ),
  ),
  task(
    [
      "Moth, mushroom, crystal",
      "Add three more helpers as rows of a table.",
      "Three new friends in five minutes. From here on, your cave grows when you write data, and not when you write functions.",
      "470.5 in a second.",
    ],
    guide(
      "ALL",
      ["Script", "helpers.gd"],
      BASICS,
      [
        [
          "In helpers.gd, write a row for each: price, growth and light.",
          script("helpers.gd", "ALL"),
          code("3-s1", "helpers.gd", '"moth"', '"crystal"'),
        ],
        [
          "In main.gd, give count their names.",
          script("main.gd", "count"),
          code("3-s1", "main.gd", "var count"),
        ],
        ["Run the scene, and buy one of each.", RUN],
      ],
      "Divide each price by its light. Who pays itself back first, and who last?",
      [
        [
          "An error at Helpers.ALL[kind].",
          "The names have to be the same everywhere: in the table, in count, and on the button, there with a capital letter.",
        ],
        [
          "A button does nothing.",
          "It is for a helper that count does not know yet.",
        ],
      ],
    ),
    quiz(
      "A moth costs 120, and gives 5 in a second. After how many seconds has it paid for itself?",
      "24",
      ["5", "600"],
      "120 divided by 5.",
      1,
    ),
  ),
  task(
    [
      "Almost in reach",
      "Show a helper only when you nearly have enough.",
      "Something new in the shop! You did not know that it exists, and now you want it. Nothing keeps people longer.",
      "A new button.",
    ],
    guide(
      "button.show",
      ["Script", "main.gd", "show_all"],
      CLASS + "canvasitem.html",
      [
        [
          "Show a button at 30 percent of its price, or when you have one already.",
          script("main.gd", "show_all"),
          code("3-s2", "main.gd", "# Who is much too dear", "button.show()"),
        ],
        [
          "Select Moth in the scene, and look at Visible in the inspector. It is off for the three dear ones.",
          "Inspector ▸ CanvasItem ▸ Visibility ▸ Visible",
        ],
        ["Run the scene, and play until the moth comes.", RUN],
      ],
      "Write 1.0 and then 0.01 instead of 0.3. What do you feel in each of these games?",
      [
        [
          "The button disappears after I have bought something.",
          "Only show it, and never hide it again.",
        ],
        [
          "Everything can be seen at the beginning.",
          "In the scene, visible has to be off for the three.",
        ],
      ],
    ),
    quiz(
      "Why is count[kind] > 0 asked as well?",
      "A helper that you have should always be seen",
      ["Otherwise, buying would be free", "The first price would change"],
      "This matters after loading a saved cave.",
      1,
    ),
  ),
  task(
    [
      "48.21M",
      "Write big numbers with a letter.",
      "Idle games are about absurdly big numbers. They only make you happy when you can read them.",
      "2.50T light.",
    ],
    guide(
      "short",
      ["Script", "main.gd", "short"],
      "tutorials/scripting/gdscript/gdscript_format_string.html",
      [
        [
          "Write short. It divides by a thousand until the number is small.",
          script("main.gd", "short"),
          code("4-s1", "main.gd", "func short", "% [number, names[step]]"),
        ],
        [
          "Use it for the light, for a second, and for prices.",
          script("main.gd", "show_all"),
          code("4-s1", "main.gd", "$Light.text"),
        ],
        ["Run the scene, and watch the letter change.", RUN],
      ],
      "Write your own names, such as spark, flame and sun. Is it still clear which one is more?",
      [
        [
          "At the end, there is an error.",
          "The list of names is over. Stop before it: step < names.size() - 1.",
        ],
        [
          "Small numbers have two places behind the point.",
          "Ask for step first. Without a letter, write no places.",
        ],
      ],
    ),
    quiz(
      "What does short(1500.0) write?",
      "1.50K",
      ["1500K", "15.0K"],
      "Divided by 1000 once.",
      1,
    ),
  ),
  task(
    [
      "A hundred at once",
      "Buy 1, 10 or 100 helpers with one click.",
      "Nobody wants to click a hundred times for a hundred worms. With a little school mathematics, one click is enough.",
      "Buy 10.",
    ],
    guide(
      "price_of",
      ["Script", "main.gd", "price_of"],
      SCOPE,
      [
        [
          "Change price_of. It gives the sum for a whole row of prices.",
          script("main.gd", "price_of"),
          code("4-s2", "main.gd", "func price_of", "(helper.grows - 1.0)"),
        ],
        [
          "Write change_many, and use many in buy and show_all.",
          script("main.gd", "change_many"),
          code("4-s2", "main.gd", "func change_many", "$Many.text"),
        ],
        ["Run the scene, and buy ten worms at once.", RUN],
      ],
      "Add “as many as possible”. How can you find this number?",
      [
        [
          "Ten cost ten times the first price.",
          "Each of them is dearer than the one before. Use the formula, or a loop.",
        ],
        [
          "An error when grows is 1.",
          "Then you divide by zero. This formula needs prices that grow.",
        ],
      ],
    ),
    quiz(
      'Two worms at the beginning: 10 and 11.5. What does price_of("worm", 2) give?',
      "21.5",
      ["20", "23"],
      "10 x (1.3225 - 1) / 0.15.",
      1,
    ),
  ),
  task(
    [
      "Softer moss",
      "Add upgrades that double one kind of helper.",
      "Your worms have become small beside the crystals. One purchase, and they count again. It feels like meeting old friends.",
      "“Softer moss: worms x2”",
    ],
    guide(
      "factor",
      ["Script", "main.gd", "factor"],
      BASICS,
      [
        [
          "In upgrades.gd, write a list. Each row has a text, a kind and a price.",
          script("upgrades.gd", "ALL"),
          code("5-s1", "upgrades.gd", "Softer moss", "A brighter lantern"),
        ],
        [
          "In main.gd, write factor, which doubles for each upgrade of this kind. Then write next_upgrade and buy_upgrade.",
          script("main.gd", "factor"),
          code("5-s1", "main.gd", "func factor", "return times"),
        ],
        ["Run the scene, and buy the first upgrade.", RUN],
      ],
      "Write an upgrade that makes all prices lower. Which function has to know it?",
      [
        [
          "The button stays after the last upgrade.",
          "next_upgrade gives -1 then. Hide the button for it.",
        ],
        [
          "Clicks are worth nothing later.",
          "Add a small part of per_second to each click.",
        ],
      ],
    ),
    quiz(
      'Two upgrades double the worms. What does factor("worm") give?',
      "4",
      ["2", "3"],
      "Two times two.",
      1,
    ),
  ),
  task(
    [
      "The tenth worm",
      "Double a helper at 10, 25, 50 and 100.",
      "“Only two more!” Small goals lie everywhere now, and each of them is a little party.",
      "4.5 becomes 10.",
    ],
    guide(
      "STEPS",
      ["Script", "main.gd", "factor"],
      BASICS,
      [
        [
          "Write STEPS, and let factor look at the number of helpers, too.",
          script("main.gd", "factor"),
          code("5-s2", "main.gd", "for step in STEPS", "times *= 2.0"),
        ],
        [
          "Look at per_second. It calls factor for each kind, so nothing has to change there.",
          script("main.gd", "per_second"),
          code("5-s2", "main.gd", "func per_second", "return sum"),
        ],
        ["Run the scene, and buy the tenth worm.", RUN],
      ],
      "Show on the button how many are missing until the next step.",
      [
        [
          "All steps work from the beginning.",
          "Compare with count[kind], and not with the number of the step.",
        ],
        [
          "Nobody notices the step.",
          'Let something fly up when it happens: float_up("x2").',
        ],
      ],
    ),
    quiz(
      "With 25 worms, how often do STEPS double them?",
      "Two times",
      ["Once", "25 times"],
      "At 10, and again at 25.",
      1,
    ),
  ),
  task(
    [
      "Until tomorrow",
      "Save the cave, and load it again.",
      "An idle game is a friend for weeks. It has to remember everything, also when the power fails.",
      "Three worms, still there.",
    ],
    guide(
      "save_cave",
      ["Script", "main.gd", "save_cave"],
      SAVING,
      [
        [
          "Write everything that you cannot calculate into one dictionary, and save it as JSON. Do this after each purchase, and when the window closes.",
          script("main.gd", "save_cave"),
          code("6-s1", "main.gd", "func save_cave", "store_string"),
        ],
        [
          "Write load_cave. Turn the numbers of count and bought into whole ones.",
          script("main.gd", "load_cave"),
          code("6-s1", "main.gd", "func load_cave", "bought = "),
        ],
        ["Run the scene, buy something, close it, and run it again.", RUN],
      ],
      "Find the file with Project ▸ Open User Data Folder. Can you read it, and give yourself a present?",
      [
        [
          "Upgrades do not work after loading.",
          "0.0 is in the list, and not 0. int makes it whole.",
        ],
        ["I want to begin again.", "Delete cave.json in the user data folder."],
      ],
    ),
    quiz(
      "Why is per_second not saved?",
      "It can be calculated from what is saved",
      ["It is too long for the file", "JSON has no numbers"],
      "What is saved twice can contradict itself.",
      1,
    ),
  ),
  task(
    [
      "While you slept",
      "Give light for the time in which the game was closed.",
      "You open the game in the morning, and there is a present. Your worms have worked all night, and waited for you.",
      "“Welcome back!”",
    ],
    guide(
      "welcome_back",
      ["Script", "main.gd", "welcome_back"],
      CLASS + "time.html",
      [
        [
          "Save the time, too. When the cave is loaded, subtract it from now.",
          script("main.gd", "save_cave"),
          code("6-s2", "main.gd", "welcome_back(Time"),
        ],
        [
          "Write welcome_back. Limit the seconds, and earn half of the light.",
          script("main.gd", "welcome_back"),
          code("6-s2", "main.gd", "func welcome_back", "$Welcome.show()"),
        ],
        [
          "Run the scene. Close it, wait for two minutes, and run it again.",
          RUN,
        ],
      ],
      "Somebody was away for a week. How much should they get, so that they stay?",
      [
        [
          "Nothing happens when I come back.",
          "Below one minute, the game says nothing. And there has to be at least one worm.",
        ],
        [
          "Somebody sets the clock forward, and gets light.",
          "This works, up to eight hours. In a game for one person, it hurts nobody.",
        ],
      ],
    ),
    quiz(
      "Ten hours are over, and the limit is eight. How many hours are counted?",
      "8",
      ["10", "0"],
      "clampf cuts off what is more.",
      1,
    ),
  ),
  task(
    [
      "A new cave",
      "Begin again, and take stars with you.",
      "You give everything away, and are happy about it. It sounds impossible, and still it is the cleverest idea of these games.",
      "New cave: +3 stars.",
    ],
    guide(
      "new_star",
      ["Script", "main.gd", "new_star"],
      SCOPE,
      [
        [
          "Count all light in earn. stars_for says how many stars it is worth.",
          script("main.gd", "stars_for"),
          code("7-s1", "main.gd", "func stars_for", "return int(pow("),
        ],
        [
          "Write new_star. It sets everything back, but not the stars.",
          script("main.gd", "new_star"),
          code("7-s1", "main.gd", "func new_star", "save_cave()"),
        ],
        ["Run the scene, and play until your first star.", RUN],
      ],
      "Write 1.0 / 2.0 instead of 1.0 / 3.0. How many stars are 100 million light worth then?",
      [
        [
          "I lose my stars.",
          "Save them, and do not set them back in new_star.",
        ],
        [
          "I can get stars without an end.",
          "all_light has to begin at 0 again.",
        ],
      ],
      "We let a program play that always buys what pays for itself first. At first, stars were so easy that the second cave earned its first one after six seconds. With the third root, the first star comes after about six minutes, and the second cave needs 71 seconds for the same light.",
    ),
    quiz(
      "You have 2 stars. How much light does everything give?",
      "Twice as much",
      ["2 more in a second", "Three times as much"],
      "1 + 2 x 0.5 = 2.",
      1,
    ),
  ),
  task(
    [
      "A falling star",
      "Let a star fall now and then, and give a minute of light for a click.",
      "You look up from your homework, and there it flies! A small present for those who are there.",
      "Quick, click!",
    ],
    guide(
      "fly_wish",
      ["Script", "main.gd", "fly_wish"],
      SCOPE,
      [
        [
          "Count down a random time. Then set the star to the left, and let it fly.",
          script("main.gd", "fly_wish"),
          code("7-s2", "main.gd", "func fly_wish", "* delta"),
        ],
        [
          "With a click, earn a minute of light.",
          script("main.gd", "catch_wish"),
          code("7-s2", "main.gd", "func catch_wish", "position.x = 2000.0"),
        ],
        ["Run the scene, and wait for the first star.", RUN],
      ],
      "Write 5 seconds instead of 40 to 90. Is it still a present, or is it work?",
      [
        ["I can click the same star twice.", "Move it away at once."],
        [
          "At the beginning, it gives nothing.",
          "maxf gives at least 20, also without a helper.",
        ],
      ],
    ),
    quiz(
      "What should happen to somebody who misses the star?",
      "Nothing at all",
      ["They lose some light", "The next one comes later"],
      "Presents do not punish.",
      1,
    ),
  ),
  task(
    [
      "A quiet guest",
      "Let the game need less power.",
      "This cave shines for hours beside other work. A good guest does not make the fan roar.",
      "The same picture, and less work.",
    ],
    guide(
      "low_processor_usage_mode",
      ["Script", "main.gd", "_ready"],
      CLASS + "os.html",
      [
        [
          "Switch on the mode that only draws when something changes.",
          script("main.gd", "_ready"),
          code(
            "8-s1",
            "main.gd",
            "OS.low_processor_usage_mode = true",
            "sleep_usec",
          ),
        ],
        [
          "Write the texts only ten times in a second.",
          script("main.gd", "_process"),
          code("8-s1", "main.gd", "show_timer -= delta", "show_all()"),
        ],
        ["Run the scene, and compare both versions in the Task Manager.", RUN],
      ],
      "Write 1.0 instead of 0.1 for the texts. What is wrong with buying now?",
      [
        [
          "Movements are not smooth any more.",
          "The pause is too long. 30000 are 30 milliseconds, so there are about 33 pictures in a second.",
        ],
        [
          "I see no difference.",
          "Compare over a minute, and close other programs first.",
        ],
      ],
    ),
    quiz(
      "Is this mode also good for a racing game?",
      "No, because there everything moves all the time",
      ["Yes, it makes all games faster", "Yes, but only at night"],
      "It saves power by drawing less.",
      1,
    ),
  ),
  task(
    [
      "Where is it boring?",
      "Draw how the light in a second grows.",
      "You cannot feel your own game any more after a hundred rounds. A line can. It shows you exactly where the others will yawn.",
      "A line like a staircase.",
    ],
    guide(
      "_draw",
      ["Script", "main.gd", "_draw"],
      "tutorials/2d/custom_drawing_in_2d.html",
      [
        [
          "Once in a second, put per_second into a list, and keep the last 60.",
          script("main.gd", "_process"),
          code("8-s2", "main.gd", "history_timer -= delta", "queue_redraw()"),
        ],
        [
          "Draw a line through them. The highest one is always at the top.",
          script("main.gd", "_draw"),
          code("8-s2", "main.gd", "func _draw", "draw_polyline"),
        ],
        ["Run the scene, and look for flat places.", RUN],
      ],
      "Play for ten minutes. Where was the line flat the longest, and what would you put there?",
      [
        [
          "The line always looks the same.",
          "It shows parts of the highest value. Write this value beside it.",
        ],
        [
          "No line at all.",
          "It needs two points, so wait for two seconds. And queue_redraw has to be called.",
        ],
      ],
    ),
    quiz(
      "The line rises in steps. What is each step?",
      "A purchase",
      ["A mistake", "A new second"],
      "Between two purchases, per_second stays the same.",
      1,
    ),
  ),
];

export default lessonsOf("idle-game-in-godot", tasks);
