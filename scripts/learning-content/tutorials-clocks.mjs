// Tutorials: Point-and-Click Adventure in Godot. Shorthand is documented in common.mjs and kit.mjs.
// Every step was done in Godot 4.8 on 2 January 2027 and filmed (scripts/videos/godot).
// The videos show the same steps in the same order.
import { lessonsOf, quiz } from "./code-lessons.mjs";
import * as c from "./clocks.mjs";
import { CLASS, guide, kit, RUN, script, tree } from "./kit.mjs";

const { code, task } = kit(
  c,
  "You know variables, functions and dictionaries, for example from GDScript for Beginners",
);

const tasks = [
  task(
    [
      "Click, and Pip goes",
      "Let a mouse walk to the place where you have clicked.",
      "In this kind of game, you do not steer a figure. You tell it what you want, and it goes. This makes calm games in which there is time to look.",
      "Pip on its way through the shop.",
    ],
    guide(
      "move_toward",
      ["Script", "pip.gd", "go"],
      "tutorials/2d/2d_movement.html",
      [
        [
          "Attach a script to Pip. It walks to its goal, with small steps.",
          tree("Main", "Pip"),
          code(
            "1-s1",
            "pip.gd",
            "position = position.move_toward",
            "# Small steps",
          ),
        ],
        [
          "Write go. clampf keeps the feet on the floor.",
          script("pip.gd", "go"),
          code("1-s1", "pip.gd", "func go", "goal = "),
        ],
        [
          "Attach a script to Main, and send Pip to each click.",
          script("main.gd", "_unhandled_input"),
          code("1-s1", "main.gd", "func _unhandled_input", "$Pip.go"),
        ],
        ["Run the scene, and click around.", RUN],
      ],
      "Click high up on the wall. Where does Pip go, and why is this the right answer?",
      [
        [
          "Pip walks up the wall.",
          "Limit y in go. Only a strip of the picture is floor.",
        ],
        [
          "Pip trembles at the end.",
          "move_toward stops exactly at the goal. If you add steps by hand, you step over it.",
        ],
      ],
    ),
    quiz(
      "Why does go change only the goal, and not the position?",
      "So that Pip walks there, and does not jump",
      [
        "Because the position cannot be changed",
        "So that Pip looks to the left",
      ],
      "_process does the walking, a little in each picture.",
      1,
    ),
  ),
  task(
    [
      "Things with names",
      "Show what lies below the mouse.",
      "Players must see what they can use. A name beside the pointer says: this is not only painted, this is something.",
      "“Flower pot”",
    ],
    guide(
      "Spot",
      ["Script", "spot.gd", "is_at"],
      CLASS + "sprite2d.html",
      [
        [
          "Read spot.gd. Each thing has a title, and knows whether a point lies on its picture.",
          script("spot.gd", "is_at"),
          code("1-s2", "spot.gd", "func is_at", "has_point"),
        ],
        [
          "In main.gd, ask all visible spots when the mouse moves, and show the title.",
          script("main.gd", "spot_at"),
          code("1-s2", "main.gd", "func spot_at", "return null"),
        ],
        ["Run the scene, and move over the shop.", RUN],
      ],
      "Select the clock, and change its title in the inspector. Did you need any code?",
      [
        [
          "The name of something hidden appears.",
          "Ask is_visible_in_tree. It is false for everything in a hidden room, too.",
        ],
        [
          "The name leaves the picture at the right edge.",
          "minf keeps it inside.",
        ],
      ],
    ),
    quiz(
      "Why is title an @export?",
      "So each thing can get its own name in the inspector",
      ["So that the name is shown larger", "So that it cannot be changed"],
      "Five things share one script, and each has its own words.",
      3,
    ),
  ),
  task(
    [
      "Pip has something to say",
      "Show words for each thing, and hide them after some time.",
      "You learn about a world from what somebody says about it. Two sentences about an old clock tell more than a page of history.",
      "“It stopped many years ago.”",
    ],
    guide(
      "say",
      ["Script", "main.gd", "say"],
      CLASS + "timer.html",
      [
        [
          "In main.gd, write click. It finds the spot, and lets Pip talk about it.",
          script("main.gd", "click"),
          code("2-s1", "main.gd", "func click", "say(spot.words)"),
        ],
        [
          "Write say. Longer texts stay longer.",
          script("main.gd", "say"),
          code("2-s1", "main.gd", "func say", "Say.hide"),
        ],
        [
          "Run the scene, and click the clock.",
          RUN,
          { see: "Pip talks too early. The next task repairs it." },
        ],
      ],
      "Write new words for all five things, as if Pip were afraid of the dark.",
      [
        [
          "The second text disappears too early.",
          "start begins the timer anew. Use one timer for all texts.",
        ],
        [
          "Nothing is said about the floor.",
          "This is right. Only spots have words.",
        ],
      ],
    ),
    quiz(
      "A text has 50 letters. How long does it stay, with 1.5 + 50 * 0.04?",
      "3.5 seconds",
      ["2 seconds", "51.5 seconds"],
      "50 times 0.04 is 2, and 1.5 more.",
      1,
    ),
  ),
  task(
    [
      "First walk, then act",
      "Wait until Pip has arrived.",
      "A hand that grabs something from the other end of the room breaks the illusion. And the small way builds a little tension each time.",
      "Pip talks beside the clock, and not before.",
    ],
    guide(
      "await",
      ["Script", "main.gd", "click"],
      "getting_started/step_by_step/signals.html",
      [
        [
          "In pip.gd, send arrived at the goal.",
          script("pip.gd", "_process"),
          code("2-s2", "pip.gd", "rotation = 0.0", "arrived.emit()"),
        ],
        [
          "In main.gd, wait for it, and ask whether the player still wants the same.",
          script("main.gd", "click"),
          code("2-s2", "main.gd", "await $Pip.arrived", "return"),
        ],
        ["Run the scene. Click the cuckoo, and then the clock.", RUN],
      ],
      "Click two things quickly, one after the other. What should happen with the first one?",
      [
        [
          "Nothing is said when Pip stands there already.",
          "go has to set walking to true each time, so that arrived comes again.",
        ],
        [
          "Pip talks about two things at once.",
          "Both calls are still waiting. Compare the goal after await.",
        ],
      ],
    ),
    quiz(
      "What does the function do while it waits at await?",
      "It rests, and everything else goes on",
      ["It stops the whole game", "It starts again from the beginning"],
      "After the signal, it goes on in the next line.",
      1,
    ),
  ),
  task(
    [
      "Into the bag",
      "Take things, and remember that they were taken.",
      "Taking everything that is not nailed down is half of the fun. And each thing is a question: what is it good for?",
      "A key in a flower pot.",
    ],
    guide(
      "bag",
      ["Script", "main.gd", "touch"],
      CLASS + "array.html",
      [
        [
          "Some spots have a value in gives. Put it into the bag.",
          script("main.gd", "touch"),
          code("3-s1", "main.gd", "func touch", "vanishes"),
        ],
        [
          "Look at the gear and the pot in the inspector. One of them vanishes, and the other one stays.",
          "Inspector ▸ Spot ▸ Vanishes",
        ],
        ["Run the scene, and take both things.", RUN],
      ],
      "What does Pip say when the pot is empty? Give it other words for the second time.",
      [
        [
          "I can take the key as often as I want.",
          "Ask for the flag before you take it, and set it afterwards.",
        ],
        [
          "The whole pot disappears.",
          "vanishes has to be off for things that only hold something.",
        ],
      ],
    ),
    quiz(
      "The key was used, and is no longer in the bag. Why does the pot not give a second one?",
      "The flag is still set",
      ["The pot is hidden", "The bag is full"],
      "The bag says what you have, and the flag says what has happened.",
      1,
    ),
  ),
  task(
    [
      "A row of pictures",
      "Show the bag at the bottom of the screen.",
      "Players think with their eyes. With all things in a row, ideas come by themselves: oil … rust … aha!",
      "Key and gear below the shop.",
    ],
    guide(
      "show_bag",
      ["Script", "main.gd", "show_bag"],
      "tutorials/ui/gui_containers.html",
      [
        [
          "Write show_bag. It makes one button for each thing, with its picture.",
          script("main.gd", "show_bag"),
          code("3-s2", "main.gd", "func show_bag", "add_child(button)"),
        ],
        [
          "Call it whenever the bag has changed, and at the start.",
          script("main.gd", "touch"),
          code("3-s2", "main.gd", "spot.visible = not", "show_bag()"),
        ],
        ["Run the scene, and fill the bag.", RUN],
      ],
      "The bag covers a part of the floor. Where else could it be? Look at two other games.",
      [
        [
          "All buttons do the same thing.",
          "bind gives each button its own value.",
        ],
        [
          "Pip runs when I click the bag.",
          "Buttons take the click. If not, something lies in front of them, or its mouse filter is wrong.",
        ],
      ],
    ),
    quiz(
      "Why is the whole row built anew each time?",
      "It is simple, and always right",
      ["Buttons cannot be removed one by one", "It is faster than one button"],
      "For ten things, nobody notices the work.",
      1,
    ),
  ),
  task(
    [
      "Does it fit?",
      "Use a thing from the bag with something in the room.",
      "This is the heart of the game. You have an idea, you try it, and the world says yes.",
      "“It opens!”",
    ],
    guide(
      "USES",
      ["Script", "rules.gd", "USES"],
      CLASS + "dictionary.html",
      [
        [
          "Read rules.gd. Each rule has two names in the order of the alphabet, and says what happens.",
          script("rules.gd", "find"),
          code("4-s1", "rules.gd", "static func find", "return USES"),
        ],
        [
          "In main.gd, choose a thing, and use it with the next click.",
          script("main.gd", "use"),
          code("4-s1", "main.gd", "func use", "bag.append"),
        ],
        ["Run the scene: key, drawer, oil.", RUN],
      ],
      "Write a funny answer for the key with the cuckoo. Players will love you for it.",
      [
        [
          "A rule is never found.",
          'The names have to be in the order of the alphabet, with " + " between them.',
        ],
        [
          "The key is gone although it did not fit.",
          "Remove things only after a rule was found.",
        ],
      ],
    ),
    quiz(
      "Why are both names sorted?",
      "So one rule is enough for both orders",
      ["So that the list looks tidy", "Because dictionaries need sorted names"],
      "Key with drawer, and drawer with key, become the same words.",
      1,
    ),
  ),
  task(
    [
      "Oil and rust",
      "Combine two things in the bag.",
      "The best moment is not finding a thing. It is understanding that two things belong together.",
      "A gear that shines.",
    ],
    guide(
      "choose",
      ["Script", "main.gd", "choose"],
      CLASS + "dictionary.html",
      [
        [
          "In rules.gd, write three more rules. A rule can also set a flag.",
          script("rules.gd", "USES"),
          code("4-s2", "rules.gd", '"gear-rusty + oil"', '"clock + pendulum"'),
        ],
        [
          "In main.gd, use both when something is chosen already.",
          script("main.gd", "choose"),
          code("4-s2", "main.gd", "if chosen and thing", "return"),
        ],
        ["Run the scene. Repair the gear, and give it to the clock.", RUN],
      ],
      "Draw the whole story as a tree: what do you need for the clock, and what do you need for this?",
      [
        [
          "A click on the same thing uses it with itself.",
          "Ask thing != chosen first.",
        ],
        [
          "Error: Cannot set texture on null.",
          "Two things in the bag have no spot. Such a rule must not have a picture.",
        ],
      ],
    ),
    quiz(
      "You add a seventh thing with two new rules. What do you have to change in main.gd?",
      "Nothing",
      ["The function use", "The list of all rooms"],
      "Rules are data. This is why they live in a file of their own.",
      1,
    ),
  ),
  task(
    [
      "Through the door",
      "Change between two rooms, with a moment of darkness.",
      "A door is a promise. Behind it, there might be anything, and the short darkness gives you time to wonder.",
      "Moonlight in the workshop.",
    ],
    guide(
      "change_room",
      ["Script", "main.gd", "change_room"],
      CLASS + "tween.html",
      [
        [
          "Write show_room. Only the room with this name is visible.",
          script("main.gd", "show_room"),
          code("5-s1", "main.gd", "func show_room", "one.visible"),
        ],
        [
          "Write change_room: dark, change, light. Pip stands at the other door afterwards.",
          script("main.gd", "change_room"),
          code("5-s1", "main.gd", "func change_room", "0.0, 0.25"),
        ],
        ["Run the scene, and visit the workshop.", RUN],
      ],
      "Add a third room: copy Workshop, change its name, and lead a door there.",
      [
        [
          "Things of the other room can still be clicked.",
          "all_spots must only give visible ones.",
        ],
        [
          "Pip walks through half of the room after the door.",
          "Set its goal together with its position.",
        ],
      ],
    ),
    quiz(
      "Why are both rooms in one scene here?",
      "For a few rooms, it is simple, and nothing has to be loaded",
      ["Godot can only have one scene", "So that Pip is in both rooms"],
      "With thirty rooms, each one gets a scene of its own.",
      1,
    ),
  ),
  task(
    [
      "Flags decide",
      "Build the look of a room only from the flags.",
      "If a drawer is open because somebody clicked it, nobody knows it after loading. If it is open because a flag says so, it is always right.",
      "An open drawer, and an empty place.",
    ],
    guide(
      "show_room",
      ["Script", "main.gd", "show_room"],
      "tutorials/io/saving_games.html",
      [
        [
          "In use, write down the new picture of a spot as a flag.",
          script("main.gd", "use"),
          code(
            "5-s2",
            "main.gd",
            'flags["picture " + spot.name] = rule.picture',
          ),
        ],
        [
          "In show_room, go through all spots, and let the flags decide.",
          script("main.gd", "show_room"),
          code(
            "5-s2",
            "main.gd",
            'for spot in $Rooms.find_children("*", "Spot"):',
            "spot.texture",
          ),
        ],
        ["Run the scene.", RUN],
      ],
      "Which other things in the game could be worked out from the flags? Think of the words of the clock.",
      [
        [
          "A thing that was taken is there again.",
          "The flag has the name of the thing, and not the name of the spot.",
        ],
        [
          "The drawer is closed again in the other room.",
          "Look for spots in all rooms, and not only in the visible one.",
        ],
      ],
    ),
    quiz(
      "What is the source of truth in this game?",
      "The flags",
      ["The pictures", "The last click"],
      "Everything that you see is made out of them.",
      1,
    ),
  ),
  task(
    [
      "What time is it?",
      "Make a puzzle with the hand of the clock.",
      "A good puzzle gives you everything that you need, and lets you find out what it means. The painting was there all the time.",
      "Ding dong!",
    ],
    guide(
      "turn_hands",
      ["Script", "main.gd", "turn_hands"],
      "tutorials/math/vector_math.html",
      [
        [
          "When the clock has both parts, a click moves the hand.",
          script("main.gd", "touch"),
          code("6-s1", "main.gd", 'if spot.name == "Clock"', "return"),
        ],
        [
          "One hour is a twelfth of a whole turn. TAU is a whole turn.",
          script("main.gd", "turn_hands"),
          code("6-s1", "main.gd", "func turn_hands", "TAU"),
        ],
        ["Run the scene, and find the right time.", RUN],
      ],
      "Ask somebody to solve it without help. Did they see the painting before or after?",
      [
        [
          "The hand turns around its end.",
          "The line has to begin at the middle of the clock.",
        ],
        ["After 11, it says 12, and nothing works.", "% 12 makes 0 out of 12."],
      ],
    ),
    quiz(
      "How much does the hand turn for three hours?",
      "A quarter of a whole turn",
      ["A third of a whole turn", "Half of a whole turn"],
      "3 of 12 is a quarter.",
      2,
    ),
  ),
  task(
    [
      "Ask the cuckoo",
      "Give a hint for the next step.",
      "Who is stuck for ten minutes looks for the answer on the internet, and then always does. A small push in the game keeps them in the story.",
      "“Oil and rust are old friends.”",
    ],
    guide(
      "HINTS",
      ["Script", "main.gd", "HINTS"],
      CLASS + "array.html",
      [
        [
          "Write the hints in the order of the story, each with the thing that it leads to.",
          script("main.gd", "HINTS"),
          code("6-s2", "main.gd", "const HINTS", "]"),
        ],
        [
          "hint gives the first one that is still open.",
          script("main.gd", "hint"),
          code("6-s2", "main.gd", "func hint", 'return "Cuckoo!"'),
        ],
        ["Run the scene, and ask the cuckoo after each step.", RUN],
      ],
      "Write a second, clearer hint for each step, for those who ask twice.",
      [
        [
          "The hint is always the same.",
          "Its name has to be a flag or a thing that appears one day.",
        ],
        ["It tells too much.", "Say where to look, and not what to do."],
      ],
    ),
    quiz(
      "What makes a good hint?",
      "It leads to the next thought",
      ["It gives the whole answer", "It is as hard as the puzzle"],
      "The player should still have the idea on their own.",
      1,
    ),
  ),
  task(
    [
      "No hunting for pixels",
      "Let everything shine that can be clicked.",
      "“I have not seen it” is not a puzzle. It only makes players angry. Show them where, and let them think about what.",
      "A shop full of light.",
    ],
    guide(
      "modulate",
      ["Script", "main.gd", "_unhandled_input"],
      CLASS + "canvasitem.html",
      [
        [
          "While Space is held, make all visible spots brighter.",
          script("main.gd", "_unhandled_input"),
          code("7-s1", "main.gd", "KEY_SPACE", "Color.WHITE"),
        ],
        [
          "A value above 1 makes a picture brighter than it is.",
          script("main.gd", "_unhandled_input"),
          code("7-s1", "main.gd", "spot.modulate"),
        ],
        ["Run the scene, and hold Space.", RUN],
      ],
      "How do players learn about this key? Write one sentence that Pip could say in the first minute.",
      [
        [
          "Things stay bright.",
          "The event comes for letting go, too. Ask event.pressed.",
        ],
        [
          "Dark things hardly change.",
          "A dark color times 1.5 is still dark. Draw a ring around them instead.",
        ],
      ],
    ),
    quiz(
      "Who needs this key most?",
      "People who do not see small things well",
      ["People who play very fast", "People who have played it before"],
      "And it does not hurt anybody else.",
      2,
    ),
  ),
  task(
    [
      "Run, Pip!",
      "Let two fast clicks make Pip run.",
      "The first walk through a room is a discovery. The tenth is a waste of time. Respect the time of your players.",
      "A mouse in a hurry.",
    ],
    guide(
      "double_click",
      ["Script", "main.gd", "_unhandled_input"],
      CLASS + "inputeventmousebutton.html",
      [
        [
          "In pip.gd, turn the constant speed into a variable.",
          script("pip.gd", "speed"),
          code("7-s2", "pip.gd", "var speed"),
        ],
        [
          "In main.gd, set it higher for a double click, and back for a single one.",
          script("main.gd", "_unhandled_input"),
          code("7-s2", "main.gd", "event.double_click:", "= 900.0"),
        ],
        ["Run the scene, and try both.", RUN],
      ],
      "Go further: a double click on a door could change the room at once. Would you like this?",
      [
        ["Pip always runs.", "Set the speed back with a single click."],
        [
          "Two slow clicks count as a double click.",
          "The time is a setting of the computer, so leave it to the system.",
        ],
      ],
    ),
    quiz(
      "A double click is two clicks. What does the first one do?",
      "Pip begins to walk there",
      ["Nothing, because it waits for the second", "Pip runs already"],
      "The second click only makes Pip faster, so nothing is lost.",
      1,
    ),
  ),
  task(
    [
      "Good night, shop",
      "Save the bag, the flags and the room.",
      "Nobody solves an adventure in one evening. Tomorrow, the gear should be gone from the table, and the key should be in the bag.",
      "The same night, one day later.",
    ],
    guide(
      "save_game",
      ["Script", "main.gd", "save_game"],
      "tutorials/io/saving_games.html",
      [
        [
          "Write three values into a file, after each step.",
          script("main.gd", "save_game"),
          code("8-s1", "main.gd", "func save_game", "store_string"),
        ],
        [
          "Read them before show_room builds the picture.",
          script("main.gd", "load_game"),
          code("8-s1", "main.gd", "func load_game", "room = data.room"),
        ],
        ["Run the scene, take two things, and run it again.", RUN],
      ],
      "Which value would you have to save, too, if Pip should stand at the same place?",
      [
        [
          "The bag is full, but the gear is on the table, too.",
          "Load first, and then call show_room.",
        ],
        [
          "After an update of my game, old files make errors.",
          "Ask with has or get for each value that might be missing.",
        ],
      ],
    ),
    quiz(
      "Why are so few values enough?",
      "Everything else is worked out from them",
      ["Pictures cannot be saved", "The file must be small"],
      "This is the reward for lesson 5.",
      3,
    ),
  ),
  task(
    [
      "Ding, dong",
      "Let the clock run, and close the story.",
      "For a whole evening, this clock was silent. Now it swings, the light gets warm, and for five seconds nobody has to do anything.",
      "Four o'clock, and all is well.",
    ],
    guide(
      "set_loops",
      ["Script", "main.gd", "finish"],
      CLASS + "tween.html",
      [
        [
          "Write finish: a pendulum that swings for ever, warm light, and the last words.",
          script("main.gd", "finish"),
          code("8-s2", "main.gd", "func finish", "End.show"),
        ],
        [
          "At the end, only Enter does something. It removes the file, and begins anew.",
          script("main.gd", "_unhandled_input"),
          code(
            "8-s2",
            "main.gd",
            "if $Screen/End.visible",
            "reload_current_scene",
          ),
        ],
        ["Run the scene, and solve the whole story.", RUN],
      ],
      "What could be different in the shop in the morning? Write three sentences.",
      [
        [
          "The pendulum swings like a machine.",
          "TRANS_SINE lets it get slow at both ends.",
        ],
        [
          "After Enter, the clock runs at once.",
          "The old file is still there. Remove it first.",
        ],
      ],
      "We let a program solve the whole story with real clicks, and load it in the middle. It found that changing the room was not saved, and that Pip could hide behind the bag.",
    ),
    quiz(
      "Why does the game wait two seconds before the last words?",
      "So that players can enjoy the swinging clock",
      ["The file needs time to be removed", "The text has to be loaded"],
      "After a long way, the picture should have a moment of its own.",
      1,
    ),
  ),
];

export default lessonsOf("point-and-click-adventure-in-godot", tasks);
