// Tutorials: Typing Game in Godot. Shorthand is documented in common.mjs and kit.mjs.
// Every step was done in Godot 4.8 on 2 January 2027 and filmed (scripts/videos/godot).
// The videos show the same steps in the same order.
import { lessonsOf, quiz } from "./code-lessons.mjs";
import * as c from "./ulla.mjs";
import { CLASS, guide, kit, RUN, script, tree } from "./kit.mjs";

const { code, task } = kit(
  c,
  "You know variables, functions and lists, for example from GDScript for Beginners",
);
const SCOPE = "classes/class_@globalscope.html";
const KEYS = CLASS + "inputeventkey.html";

const tasks = [
  task(
    [
      "O, w, l",
      "Type a word, key by key, until Ulla takes the letter.",
      "Three keys, and the word gets paler with each of them. It is almost nothing, and still your fingers want to do it again.",
      "“Delivered!”",
    ],
    guide(
      "unicode",
      ["Script", "main.gd", "_unhandled_key_input"],
      KEYS,
      [
        [
          "In letter.gd, write type. It compares one key with the next letter of the word.",
          script("letter.gd", "type"),
          code("1-s1", "letter.gd", "func type", "return true"),
        ],
        [
          "Attach main.gd to Main. It makes a letter, and gives every key that writes something to type.",
          tree("Main"),
          code("1-s1", "main.gd", "func _unhandled_key_input", "to_lower())"),
        ],
        ["Run the scene, and type owl.", RUN],
      ],
      "Write your own name as the first word. Does it also work with a capital letter?",
      [
        [
          "Nothing happens when I type.",
          "Click into the window of the game first. Then it gets your keys.",
        ],
        [
          "One press writes three letters.",
          "A key that is held sends echoes. Return when event.echo is true.",
        ],
      ],
    ),
    quiz(
      "typed is 1, and the word is owl. Which key is right now?",
      "w",
      ["o", "l"],
      "word[1] is the second letter.",
      1,
    ),
  ),
  task(
    [
      "A bag full of words",
      "Take a new word from a list, and let finished letters fly to Ulla.",
      "Whoosh, off it goes, and the next one is there already. You do not read any more. Your fingers do it alone.",
      "Letters: 4",
    ],
    guide(
      "pick_random",
      ["Script", "main.gd", "new_word"],
      CLASS + "array.html",
      [
        [
          "In words.gd, write a list. All words only have small letters.",
          script("words.gd", "EASY"),
          code("1-s2", "words.gd", "const EASY", "]"),
        ],
        [
          "In main.gd, take one of them. A finished letter moves to Away, and flies to Ulla.",
          script("main.gd", "deliver"),
          code("1-s2", "main.gd", "letter.reparent", "queue_free"),
        ],
        ["Run the scene, and type four words.", RUN],
      ],
      "Write ten words into the list that have to do with your favorite thing.",
      [
        [
          "The same word comes two times.",
          "This can happen with pick_random. Remember the last one if you do not like it.",
        ],
        [
          "I can never finish one of my words.",
          "Is there a capital letter in it? The game makes each key small.",
        ],
      ],
    ),
    quiz(
      "Why does the finished letter move to Away?",
      "So that Letters only has those that wait",
      ["Only there, it can fly", "So that it is drawn behind the sky"],
      "Later, the game often asks who is still waiting.",
      1,
    ),
  ),
  task(
    [
      "It is raining letters",
      "Let letters sink, and send a new one every three seconds.",
      "Suddenly there are two. Then three. You do not do anything differently, but your shoulders go up.",
      "Three letters in the sky.",
    ],
    guide(
      "next_letter",
      ["Script", "main.gd", "_process"],
      "tutorials/scripting/idle_and_physics_processing.html",
      [
        [
          "In letter.gd, let the letter sink with its speed.",
          script("letter.gd", "_process"),
          code("2-s1", "letter.gd", "func _process", "speed * delta"),
        ],
        [
          "In main.gd, count down three seconds, and make the next letter at a random place.",
          script("main.gd", "_process"),
          code("2-s1", "main.gd", "next_letter -= delta", "new_letter()"),
        ],
        ["Run the scene, and do not let more than two wait.", RUN],
      ],
      "Write 1 instead of 3 seconds. How long can you keep up?",
      [
        [
          "All letters come at the same place.",
          "randf_range gives a new number for each of them. Call it in new_letter.",
        ],
        [
          "A hundred letters in a second.",
          "Set next_letter back to 3 when it is over.",
        ],
      ],
    ),
    quiz(
      "A letter sinks with 40 pixels in a second. The way is 510 long. About how long do you have?",
      "13 seconds",
      ["5 seconds", "40 seconds"],
      "510 divided by 40.",
      1,
    ),
  ),
  task(
    [
      "You, please!",
      "Choose a letter with its first key.",
      "Left or right? The short one, or the one that is almost down? One key is enough to decide, and now it is really your game.",
      "The chosen one gets larger.",
    ],
    guide(
      "find",
      ["Script", "main.gd", "find"],
      CLASS + "array.html",
      [
        [
          "Write find. It takes the lowest letter that goes on with this key.",
          script("main.gd", "find"),
          code("2-s2", "main.gd", "func find", "return best"),
        ],
        [
          "In new_word, only take words that begin differently from all the others.",
          script("main.gd", "new_word"),
          code("2-s2", "main.gd", "# Two words on the screen", "free = words"),
        ],
        ["Run the scene, wait for three letters, and choose.", RUN],
      ],
      "Draw a thin line from Ulla to the chosen letter.",
      [
        [
          "Two words begin with the same letter.",
          "There are more letters in the sky than beginnings in your list. Add words with other beginnings.",
        ],
        ["All letters are large.", "aim has to make the old one small first."],
      ],
    ),
    quiz(
      "What does filter do with the list of words?",
      "It gives a new list with the fitting ones",
      ["It deletes words for ever", "It sorts them by length"],
      "The list itself stays as it is.",
      1,
    ),
  ),
  task(
    [
      "Wet paper",
      "Take a life when a letter reaches the roofs.",
      "It falls, and you see it, and two keys are missing. Oh no! Now each letter has a weight.",
      "“Morning! 12 letters delivered.”",
    ],
    guide(
      "lose",
      ["Script", "main.gd", "lose"],
      CLASS + "node.html",
      [
        [
          "In _process, look for letters below 470, and call lose.",
          script("main.gd", "_process"),
          code(
            "3-s1",
            "main.gd",
            "if letter.position.y > 470.0",
            "lose(letter)",
          ),
        ],
        [
          "Write lose. If this letter was the target, let it go first. At 0 lives, the night ends.",
          script("main.gd", "lose"),
          code("3-s1", "main.gd", "func lose", "end()"),
        ],
        ["Run the scene, and lose three letters.", RUN],
      ],
      "Let a lost letter make a small splash on the roof.",
      [
        [
          "An error when I go on typing after a letter was lost.",
          "target still points to it. Call aim(null).",
        ],
        [
          "After the end, letters still come.",
          "Return at the beginning of _process when lives is 0.",
        ],
      ],
    ),
    quiz(
      "Why does lose use remove_child, and not only queue_free?",
      "The letter is out of the list at once",
      ["It makes a sound", "queue_free does not work with letters"],
      "Otherwise, it could be lost two times.",
      1,
    ),
  ),
  task(
    [
      "No, no, no",
      "Let a letter shake when a key is wrong, and count keys in a row.",
      "Your finger slips, and the letter shakes its head. It is not angry. You have to laugh, and go on.",
      "0 in a row.",
    ],
    guide(
      "shake",
      ["Script", "letter.gd", "shake"],
      CLASS + "tween.html",
      [
        [
          "In letter.gd, write shake. A tween moves the picture to the right and to the left.",
          script("letter.gd", "shake"),
          code("3-s2", "letter.gd", "func shake", "0.04)"),
        ],
        [
          "In main.gd, write wrong. It counts the mistake, and sets the row to 0.",
          script("main.gd", "wrong"),
          code("3-s2", "main.gd", "func wrong", "show_all()"),
        ],
        ["Run the scene, and type a wrong key.", RUN],
      ],
      "Let a mistake delete the whole word. Play both versions, and write down how they feel.",
      [
        [
          "The letter moves away when it shakes.",
          "Move the picture, and not the whole letter. And end at 0.",
        ],
        [
          "Shift counts as a mistake.",
          "Only go on when unicode is more than 0.",
        ],
      ],
    ),
    quiz(
      "Your row is 14, and you make a mistake. What is typed of the word?",
      "As much as before",
      ["Nothing any more", "One letter less"],
      "Only the row is gone.",
      1,
    ),
  ),
  task(
    [
      "Every night a little harder",
      "Add levels with longer words and faster letters.",
      "You do not notice it. Only when you look back, you see: three days ago, this was much too fast for you.",
      "Level 2.",
    ],
    guide(
      "level",
      ["Script", "main.gd", "level"],
      SCOPE,
      [
        [
          "In words.gd, add longer words, and write of. It says which list belongs to which level.",
          script("words.gd", "of"),
          code("4-s1", "words.gd", "static func of", "MIDDLE + LONG"),
        ],
        [
          "In main.gd, go up after each eight letters. The pause and the speed follow the level.",
          script("main.gd", "deliver"),
          code("4-s1", "main.gd", "if delivered % 8 == 0", "say("),
        ],
        ["Run the scene, and reach level 3.", RUN],
      ],
      "Change only one of the three numbers, but strongly. Why is this less fun?",
      [
        [
          "At level 20, letters come without any pause.",
          "maxf keeps at least 1.3 seconds.",
        ],
        [
          "It says level 2 at the beginning.",
          "0 % 8 is also 0. Look only after a delivery, when the number is at least 1.",
        ],
      ],
    ),
    quiz(
      "The pause is 3.4 - level * 0.25. How long is it at level 4?",
      "2.4 seconds",
      ["3.15 seconds", "1.3 seconds"],
      "3.4 - 1.",
      1,
    ),
  ),
  task(
    [
      "Fast or clean?",
      "Give points for long words, and more for a long row.",
      "18, 19, 20, now everything counts twice! And suddenly you type very, very carefully.",
      "22 in a row, x2.",
    ],
    guide(
      "times",
      ["Script", "main.gd", "times"],
      SCOPE,
      [
        [
          "Write times. Each 20 keys in a row add one, up to 5.",
          script("main.gd", "times"),
          code("4-s2", "main.gd", "func times", "return mini"),
        ],
        [
          "In deliver, give 10 points for each letter of the word, times this number.",
          script("main.gd", "deliver"),
          code("4-s2", "main.gd", "score += letter.word.length()"),
        ],
        ["Run the scene, and reach x2.", RUN],
      ],
      "Should a mistake take away the whole row, or only ten keys of it? Try it.",
      [
        [
          "It stays at x1 for ever.",
          "Look whether streak grows in type, with each right key.",
        ],
        [
          "A warning about a division.",
          "Two whole numbers give a whole one. This is what we want here.",
        ],
      ],
    ),
    quiz(
      "“moon”, with 45 keys in a row. How many points?",
      "120",
      ["40", "90"],
      "4 x 10 x 3.",
      1,
    ),
  ),
  task(
    [
      "Let go",
      "Let go of a word with Escape.",
      "Half a word, and behind it, another one falls. Letting go is hard. Who can do it saves the night.",
      "A letter with two pale keys.",
    ],
    guide(
      "KEY_ESCAPE",
      ["Script", "main.gd", "_unhandled_key_input"],
      KEYS,
      [
        [
          "With Escape or Backspace, call aim(null), and return.",
          script("main.gd", "_unhandled_key_input"),
          code("5-s1", "main.gd", "if event.keycode == KEY_ESCAPE", "return"),
        ],
        [
          "Look at find. It asks for the next key, and not for the first one. So you can go on in the middle of a word.",
          script("main.gd", "find"),
          code(
            "5-s1",
            "main.gd",
            "if letter.next_key() == key",
            "best = letter",
          ),
        ],
        ["Run the scene. Begin a word, let go, and type another one.", RUN],
      ],
      "Let the game choose a new target by itself when a letter is almost down. Is this help, or is it annoying?",
      [
        [
          "After Escape, the wrong letter goes on.",
          "Two of them wait for the same key now. The lowest one is taken.",
        ],
        [
          "Escape closes my game.",
          "This only happens when you have written it somewhere. Godot does not do it by itself.",
        ],
      ],
    ),
    quiz(
      "You have typed “la” of “lamp”, and pressed Escape. With which key do you get it back?",
      "m",
      ["l", "p"],
      "next_key gives the third letter.",
      1,
    ),
  ),
  task(
    [
      "The wind holds its breath",
      "Add blue letters that stop the sky for four seconds.",
      "Everything stands still. You hear your own breath, and type three words in peace. Then it goes on.",
      "A blue envelope.",
    ],
    guide(
      "calm",
      ["Script", "main.gd", "calm"],
      CLASS + "node.html",
      [
        [
          "In letter.gd, add kind, and change the picture for “wind”.",
          script("letter.gd", "_ready"),
          code("5-s2", "letter.gd", 'if kind == "wind"', "preload"),
        ],
        [
          "In main.gd, count calm down. As long as it is more than 0, no letter sinks, and no new one comes.",
          script("main.gd", "_process"),
          code("5-s2", "main.gd", "calm -= delta", "return"),
        ],
        ["Run the scene, and wait for a blue letter.", RUN],
      ],
      "Invent a second kind: a letter that lets all others rise a little.",
      [
        [
          "I cannot type while it is calm.",
          "Keys do not come through _process, so they still work. Look whether you have paused the whole tree.",
        ],
        [
          "Nearly all letters are blue.",
          "randf gives numbers between 0 and 1. Less than 0.1 is one of ten.",
        ],
      ],
    ),
    quiz(
      "Why does the blue letter not come at a fixed time?",
      "A surprise makes people look more closely",
      ["Godot cannot count to ten", "So that it is never used"],
      "Maybe the next one is blue!",
      1,
    ),
  ),
  task(
    [
      "How fast are you?",
      "Measure words in a minute, and how many keys were right.",
      "A number that belongs only to you. Today 15, next week 18. Nobody has given it to you. You have typed it.",
      "15 words in a minute, 98% right.",
    ],
    guide(
      "words_per_minute",
      ["Script", "main.gd", "words_per_minute"],
      SCOPE,
      [
        [
          "Let time run only while there is a target.",
          script("main.gd", "_process"),
          code("6-s1", "main.gd", "if target:", "time += delta"),
        ],
        [
          "Write both functions. Five keys are one word.",
          script("main.gd", "words_per_minute"),
          code("6-s1", "main.gd", "func words_per_minute", "maxf(right_keys"),
        ],
        ["Run the scene, and play until the end.", RUN],
      ],
      "Should mistakes make the speed smaller? Write a second formula, and compare.",
      [
        [
          "The speed is enormous after one key.",
          "Only a moment is over. maxf divides by at least a tenth of a minute.",
        ],
        [
          "Accuracy is always 0 or 100.",
          "100.0 has to have a point, so that Godot calculates with parts.",
        ],
      ],
      "We let a program play with five keys in a second, which is 60 words in a minute. At first, the game said 40, because it also counted the time in which no letter was there.",
    ),
    quiz(
      "90 right keys, and 10 mistakes. What is the accuracy?",
      "90%",
      ["80%", "99%"],
      "90 of 100 keys.",
      1,
    ),
  ),
  task(
    [
      "The red keys",
      "Draw a keyboard that shows where your fingers get lost.",
      "So it is the p, all the time! You have always felt it, and now it stands there in red. You can do something about it.",
      "Green, green, red.",
    ],
    guide(
      "Keys",
      ["Script", "keys.gd", "_draw"],
      "tutorials/2d/custom_drawing_in_2d.html",
      [
        [
          "In keys.gd, count right and wrong tries for each key. trouble gives a number from 0 to 1.",
          script("keys.gd", "trouble"),
          code("6-s2", "keys.gd", "func count", "maxf(wrong"),
        ],
        [
          "Draw three rows, and mix green and red with lerp. In main.gd, count in type and in wrong.",
          script("keys.gd", "_draw"),
          code("6-s2", "keys.gd", "func _draw", "draw_string"),
        ],
        ["Run the scene, and make a few mistakes on purpose.", RUN],
      ],
      "Write the rows of your own keyboard into ROWS. What changes for other languages?",
      [
        [
          "The wrong key gets red.",
          "Count the key that was needed, and not the one that was pressed.",
        ],
        ["The keyboard stays gray.", "Call queue_redraw when the night ends."],
      ],
    ),
    quiz(
      'e was right 9 times and wrong once. What does trouble("e") give?',
      "0.1",
      ["0.9", "1"],
      "One of ten tries.",
      1,
    ),
  ),
  task(
    [
      "Practice what is hard",
      "Choose words that have your hard keys.",
      "A good teacher remembers what you cannot do yet, and brings it back with a smile. This one has feathers.",
      "zoo, quiz, zebra …",
    ],
    guide(
      "trouble",
      ["Script", "main.gd", "new_word"],
      CLASS + "array.html",
      [
        [
          "Write trouble in main.gd. It is the average of all keys of a word.",
          script("main.gd", "trouble"),
          code("7-s1", "main.gd", "func trouble", "word.length()"),
        ],
        [
          "In new_word, pick four words, and take the hardest one.",
          script("main.gd", "new_word"),
          code("7-s1", "main.gd", "# Of four words", "return best"),
        ],
        ["Run the scene. Always miss the same key, and watch the words.", RUN],
      ],
      "Write 1 and then 30 instead of 4 words. Which game teaches better?",
      [
        [
          "I only get long words.",
          "Divide by the length. Otherwise, more keys always mean more trouble.",
        ],
        [
          "After a new start, it has forgotten everything.",
          "Save hits and misses in a file, such as in the last task.",
        ],
      ],
    ),
    quiz(
      "You have not made any mistakes yet. Which word does it take?",
      "The first of the four",
      ["None at all", "The longest one"],
      "All of them have 0, and nobody is harder than the first.",
      1,
    ),
  ),
  task(
    [
      "Your own words",
      "Read words from a text file, in any language.",
      "Your little brother gets dinosaurs, your grandma gets the names of her grandchildren, and you get the words for Thursday's test.",
      "سلام, قمر, pizza.",
    ],
    guide(
      "own",
      ["Script", "words.gd", "own"],
      CLASS + "fileaccess.html",
      [
        [
          "In words.gd, write own. It reads words.txt, one word in each line.",
          script("words.gd", "own"),
          code("7-s2", "words.gd", "static func own", "return found"),
        ],
        [
          "In main.gd, take your own words when there are some.",
          script("main.gd", "new_word"),
          code("7-s2", "main.gd", "var words := own if own"),
        ],
        [
          "Put a file words.txt into the user data folder, and run the scene.",
          "Project ▸ Open User Data Folder",
        ],
      ],
      "Write a second file with the translation of each word. Show one, and let people type the other one.",
      [
        [
          "My words do not come.",
          "The file has to be called words.txt, and to lie in the user data folder, not in the project.",
        ],
        [
          "Some letters are squares.",
          "The font does not know them. Use another font in the project settings.",
        ],
      ],
      "We have tried it with Arabic words. They are written from right to left, and get paler from the right.",
    ),
    quiz(
      "What does strip_edges do with “ owl ”?",
      "It takes away the spaces at both ends",
      ["It takes away the first and the last letter", "It makes it bold"],
      "Otherwise, nobody could finish the word.",
      1,
    ),
  ),
  task(
    [
      "A whole parcel",
      "Send a whole sentence after each level.",
      "No other letter in the sky, only this one long sentence. You sit up straight. Now you show what you can do.",
      "“the owl brings the mail”",
    ],
    guide(
      "new_parcel",
      ["Script", "main.gd", "new_parcel"],
      CLASS + "packedscene.html",
      [
        [
          "Add sentences to words.gd, and the picture to letter.gd.",
          script("words.gd", "PARCELS"),
          code("8-s1", "words.gd", "const PARCELS", "]"),
        ],
        [
          "In main.gd, write new_parcel. It is a letter with a long word and a small speed.",
          script("main.gd", "new_parcel"),
          code("8-s1", "main.gd", "func new_parcel", "add_child(parcel)"),
        ],
        ["Run the scene, and reach the first parcel.", RUN],
      ],
      "Write five sentences that tell a small story, one after the other.",
      [
        [
          "No letters come after the parcel.",
          "Set parcel_waits to false, also when the parcel is lost.",
        ],
        [
          "I cannot type the spaces.",
          "A space also has a unicode. Look whether your sentence has two of them in a row.",
        ],
      ],
    ),
    quiz(
      "What is new in the code for typing a sentence?",
      "Nothing, a space is a letter like all others",
      ["A list of words for each sentence", "A special key for spaces"],
      "word[typed] can also be a space.",
      1,
    ),
  ),
  task(
    [
      "It waits for you",
      "Let the speed follow the player, and keep the best result.",
      "Your grandma plays it, and your cousin plays it, and both say: “It was just right!” They have not seen the same game.",
      "Your best: 24 words in a minute.",
    ],
    guide(
      "pace",
      ["Script", "main.gd", "pace"],
      SCOPE,
      [
        [
          "Each delivery makes pace 2 percent larger, and each lost letter makes it 12 percent smaller.",
          script("main.gd", "lose"),
          code("8-s2", "main.gd", "pace = maxf"),
        ],
        [
          "At the end, read the best result, compare it, and save it again.",
          script("main.gd", "end"),
          code("8-s2", "main.gd", "var best := 0.0", "Your best"),
        ],
        ["Run the scene. Play once well, and once very slowly.", RUN],
      ],
      "Should players know that the game helps them? Write down a reason for it, and one against it.",
      [
        [
          "It gets so slow that nothing happens.",
          "maxf keeps pace at 0.6 or more.",
        ],
        [
          "The best result gets smaller.",
          "Take the larger one of both with maxf, before you save.",
        ],
      ],
      "We let a program play at four speeds. With one key in a second, it delivered 24 letters before the night was over, and with five keys 90.",
    ),
    quiz(
      "pace is 1, and one letter is lost. What is it now?",
      "0.88",
      ["0.98", "1.12"],
      "1 x 0.88.",
      1,
    ),
  ),
];

export default lessonsOf("typing-game-in-godot", tasks);
