// Tutorials: Dialogue and Quests in Godot. Shorthand is documented in common.mjs and kit.mjs.
// Every step was done in Godot 4.8 on 2 January 2027 and filmed (scripts/videos/godot).
// The videos show the same steps in the same order.
import { lessonsOf, quiz } from "./code-lessons.mjs";
import * as c from "./harbor.mjs";
import { CLASS, guide, kit, RUN, script, tree } from "./kit.mjs";

const { code, task } = kit(
  c,
  "You know variables, functions and dictionaries, for example from GDScript for Beginners",
);

const tasks = [
  task(
    [
      "A fox in the harbor",
      "Let the fox walk between houses and people.",
      "Before anybody can talk, somebody has to go there. Walking should feel easy, and never get stuck at a corner.",
      "A fox that slides along every wall.",
    ],
    guide(
      "move_and_slide",
      ["Script", "fox.gd", "_physics_process"],
      "tutorials/physics/using_character_body_2d.html",
      [
        ["Select Fox, and attach a script.", tree("Main", "Fox")],
        [
          "Read the arrow keys, and move with move_and_slide. clamp keeps the fox in the picture.",
          script("fox.gd", "_physics_process"),
          code("1-s1", "fox.gd", "velocity =", "clamp"),
        ],
        ["Run the scene, and walk around the houses.", RUN],
      ],
      "Walk diagonally against a house. What does the fox do, and what would it do without sliding?",
      [
        [
          "The fox walks through people.",
          "Each person needs a StaticBody2D with a shape. An Area2D alone does not stop anybody.",
        ],
        [
          "The fox stops far away from a house.",
          "Its shape is too large. Only the feet should bump into things.",
        ],
      ],
    ),
    quiz(
      "Why does only a small shape at the feet of the fox collide?",
      "So that its head may be in front of a wall behind it",
      ["Because large shapes are not allowed", "So that it walks faster"],
      "In a picture from above, only the feet stand on the ground.",
      1,
    ),
  ),
  task(
    [
      "Who is there?",
      "Show a hint when the fox comes near, and call the person with Space.",
      "Players should never guess whether they are close enough. A small hint answers it before they ask.",
      "“Space” appears below the mole.",
    ],
    guide(
      "body_entered",
      ["Script", "person.gd", "_ready"],
      CLASS + "area2d.html",
      [
        [
          "Open person.gd. When the fox comes in, tell it who is there. When it leaves, take this back.",
          script("person.gd", "_ready"),
          code("1-s2", "person.gd", "body_entered", "$Hint.hide"),
        ],
        [
          "In fox.gd, send the signal talk when Space is pressed beside somebody.",
          script("fox.gd", "_unhandled_input"),
          code("1-s2", "fox.gd", "func _unhandled_input", "talk.emit"),
        ],
        [
          "Attach a script to Main, and connect the signal.",
          script("main.gd"),
          code("1-s2", "main.gd", "func _ready", "print"),
        ],
        [
          "Run the scene, and call the mole.",
          RUN,
          { see: "The fox talks to Mole" },
        ],
      ],
      "Two people stand close together. Who answers? Find out with the hints.",
      [
        [
          "Error: Invalid assignment of property 'person'.",
          "The area has found a wall or a person, and not the fox. Give the fox a collision layer of its own, and let the areas look only for it.",
        ],
        [
          "The fox still talks to somebody who is far away.",
          "body_exited has to set person back to null.",
        ],
      ],
    ),
    quiz(
      "Why does leaving ask: if fox.person == self?",
      "The fox may already stand beside somebody else",
      ["An area can be left only once", "So that the hint is hidden faster"],
      "Otherwise, leaving the first person would delete the second one.",
      2,
    ),
  ),
  task(
    [
      "The first talk",
      "Show one line after the other in a box.",
      "A talk is a path through lines. If each line names the next one, you can read, move and change the path without touching the code.",
      "“I lost my glasses. Everything is so soft.”",
    ],
    guide(
      "Talks.ALL",
      ["Script", "talks.gd", "ALL"],
      "tutorials/scripting/gdscript/gdscript_basics.html",
      [
        [
          "Read talks.gd. Each line has a name, who speaks, a text, and perhaps next.",
          script("talks.gd", "ALL"),
          code("2-s1", "talks.gd", '"mole": {', "},"),
        ],
        [
          "Attach a script to Dialog. open begins with the line start, and say shows one.",
          script("dialog.gd", "say"),
          code("2-s1", "dialog.gd", "func open", "$Text.text"),
        ],
        [
          "Go on with Space. After the last line, hide the box and send closed.",
          script("dialog.gd", "_input"),
          code("2-s1", "dialog.gd", "func _input", "closed.emit"),
        ],
        [
          "Stop the fox while somebody talks. main.gd sets busy, and takes it back at the end.",
          script("main.gd", "talk_to"),
          code("2-s1", "main.gd", "func talk_to", ".open("),
        ],
        ["Run the scene, and talk to everybody.", RUN],
      ],
      "Write a talk of your own with four lines for the owl.",
      [
        [
          "The box opens again at once.",
          "The same key is used two times. set_input_as_handled tells the others that it is taken.",
        ],
        [
          "Error: Invalid access to key.",
          "next names a line that does not exist. Look for a typing mistake.",
        ],
      ],
    ),
    quiz(
      "How does the box know that a talk is over?",
      "The line has no next",
      ["After four lines", "The fox walks away"],
      "Nothing follows, so the box closes.",
      1,
    ),
  ),
  task(
    [
      "Letter by letter",
      "Let the text appear slowly, and let fast readers skip it.",
      "Slow text has a rhythm, like a voice. But nothing makes players more impatient than waiting for words that they have read already.",
      "A line that writes itself.",
    ],
    guide(
      "visible_characters",
      ["Script", "dialog.gd", "_process"],
      CLASS + "label.html",
      [
        [
          "In dialog.gd, count the letters with the time, and show so many of them.",
          script("dialog.gd", "_process"),
          code("2-s2", "dialog.gd", "func _process", "visible_characters"),
        ],
        [
          "While a line is not complete, Space shows all of it.",
          script("dialog.gd", "_input"),
          code("2-s2", "dialog.gd", "if not is_complete():", "return"),
        ],
        ["Run the scene. Wait once, and hurry once.", RUN],
      ],
      "Try 15 and 120 letters in a second. Which speed fits to the mole, and which to the gull?",
      [
        [
          "Words jump to the next line while they are written.",
          "Use visible_characters, and do not cut the text itself. So Godot knows the whole line from the start.",
        ],
        [
          "Space skips a line that I have not read.",
          "The first press must only complete the line, and then return.",
        ],
      ],
    ),
    quiz(
      "What does visible_characters = -1 mean?",
      "All letters can be seen",
      ["No letter can be seen", "The last letter is missing"],
      "It is the usual value of a Label.",
      2,
    ),
  ),
  task(
    [
      "Faces",
      "Show who is speaking.",
      "A name must be read, and a face is seen. In a talk between two, this makes each change clear.",
      "The mole, large and short-sighted.",
    ],
    guide(
      "FACES",
      ["Script", "talks.gd", "FACES"],
      CLASS + "texturerect.html",
      [
        [
          "In talks.gd, add a picture for each name.",
          script("talks.gd", "FACES"),
          code("3-s1", "talks.gd", "const FACES", "}"),
        ],
        [
          "In dialog.gd, show the face of the one who speaks.",
          script("dialog.gd", "say"),
          code("3-s1", "dialog.gd", "$Face.texture"),
        ],
        ["Run the scene, and watch when the fox answers.", RUN],
      ],
      'Draw a second face for the mole, and let a line choose it with a key such as "mood".',
      [
        [
          "Error: Invalid access to key.",
          "A name in the talks is written differently from the name in FACES.",
        ],
        [
          "The face is very large or very small.",
          "Look at expand_mode and stretch_mode of the TextureRect.",
        ],
      ],
    ),
    quiz(
      "A new person talks. Where do you add the face?",
      "Only in FACES",
      ["In each line that the person says", "In _process of the box"],
      "The box finds it with the name.",
      3,
    ),
  ),
  task(
    [
      "Voices out of one tone",
      "Let a soft tone sound while somebody speaks, with a pitch for each person.",
      "Recording voices is expensive, and has to be done for each language. A short tone gives everybody a character, in any language.",
      "A mole that hums, and a gull that squeaks.",
    ],
    guide(
      "pitch_scale",
      ["Script", "dialog.gd", "_process"],
      CLASS + "audiostreamplayer.html",
      [
        [
          "In dialog.gd, give each person a pitch.",
          script("dialog.gd", "PITCH"),
          code("3-s2", "dialog.gd", "const PITCH"),
        ],
        [
          "Play the tone after every third letter, each time a little different.",
          script("dialog.gd", "_process"),
          code("3-s2", "dialog.gd", "var before", "$Voice.play"),
        ],
        ["Run the scene with sound, and talk to everybody.", RUN],
      ],
      "Turn the sound off in your game settings. Is anything important lost? It should not be.",
      [
        [
          "It sounds like a machine.",
          "Play it less often, and change the pitch a little with randf_range.",
        ],
        [
          "The tone is too loud after a while.",
          "Lower volume_db. A sound that you hear a thousand times has to be quiet.",
        ],
      ],
      "The video has no sound. Run the project to hear the voices.",
    ),
    quiz(
      "What does pitch_scale = 0.7 do?",
      "The tone gets lower",
      ["The tone gets quieter", "The tone comes later"],
      "Below 1, a sound is played slower and lower.",
      1,
    ),
  ),
  task(
    [
      "Your answer",
      "Let the player choose between answers.",
      "Listening is a film. As soon as you answer, you are somebody in this harbor.",
      "“I will look for them.” or “Sorry, I have no time.”",
    ],
    guide(
      "choices",
      ["Script", "dialog.gd", "show_choices"],
      CLASS + "button.html",
      [
        [
          "In talks.gd, write choices instead of next. Each answer has a text and a next line.",
          script("talks.gd", "ALL"),
          code("4-s1", "talks.gd", '"mole": {', "},"),
        ],
        [
          "In dialog.gd, make a button for each answer. It calls say with its next line.",
          script("dialog.gd", "show_choices"),
          code("4-s1", "dialog.gd", "func show_choices", "add_child"),
        ],
        ["Run the scene, and answer with the mouse.", RUN],
      ],
      "Write an answer that leads back to the question. When is this useful?",
      [
        [
          "The old answers are still there.",
          "Take all buttons away before you make new ones.",
        ],
        [
          "Space skips the question.",
          "When a line has choices, _input has to leave the key to the buttons.",
        ],
      ],
    ),
    quiz(
      "When do the buttons appear?",
      "When the whole line can be read",
      [
        "Together with the first letter",
        "When the player presses a key for them",
      ],
      "Otherwise, somebody answers a question that is not there yet.",
      1,
    ),
  ),
  task(
    [
      "Without the mouse",
      "Choose answers with the arrow keys and Enter.",
      "Somebody who walks with keys wants to answer with keys. And it opens your game for gamepads, and for people who cannot use a mouse.",
      "A frame around the first answer.",
    ],
    guide(
      "grab_focus",
      ["Script", "dialog.gd", "show_choices"],
      "tutorials/ui/gui_navigation.html",
      [
        [
          "In dialog.gd, give the focus to the first button.",
          script("dialog.gd", "show_choices"),
          code(
            "4-s2",
            "dialog.gd",
            "if $Choices.get_child_count",
            "grab_focus",
          ),
        ],
        [
          "Godot finds the neighbors by itself. The arrow keys and the stick of a gamepad work at once.",
          "Inspector ▸ Control ▸ Focus",
        ],
        ["Run the scene, and play it without the mouse.", RUN],
      ],
      "Unplug your mouse, or put it away, and play the whole harbor.",
      [
        [
          "No button has a frame.",
          "grab_focus works only after add_child, when the button is in the scene.",
        ],
        [
          "An answer is chosen by mistake.",
          "The key that completes the line also presses the button. Complete the line first, and mark the key as handled.",
        ],
      ],
    ),
    quiz(
      "What is the focus?",
      "It says which control gets the keys",
      ["The sharpness of a picture", "The button below the mouse"],
      "Only one control has it at a time.",
      2,
    ),
  ),
  task(
    [
      "Promises are remembered",
      "Set a flag in a talk, and show answers only when they fit.",
      "“I help the mole.” Saying this before you know the mole would be strange. Flags let a story react to what has happened.",
      "An answer that was not there before.",
    ],
    guide(
      "flags",
      ["Script", "main.gd", "flags"],
      CLASS + "dictionary.html",
      [
        [
          "In talks.gd, give a line set, and an answer if.",
          script("talks.gd", "ALL"),
          code("5-s1", "talks.gd", '"help":'),
        ],
        [
          "In dialog.gd, tell each line with a signal, and leave out answers that do not fit.",
          script("dialog.gd", "show_choices"),
          code("5-s1", "dialog.gd", 'if choice.has("if")', "continue"),
        ],
        [
          "In main.gd, keep the flags.",
          script("main.gd", "happen"),
          code("5-s1", "main.gd", "func happen", "flags[line.set]"),
        ],
        ["Run the scene. Ask the owl before and after the mole.", RUN],
      ],
      "Add a flag for the answer “Sorry, I have no time.” Who could mention it later?",
      [
        [
          "The answer never appears.",
          "The names after set and if have to be the same, letter by letter.",
        ],
        [
          "A question has no answers at all.",
          "Each question needs one answer without if.",
        ],
      ],
    ),
    quiz(
      "What is a flag in a story?",
      "A note that something has happened",
      ["The end of a talk", "A picture above a person"],
      "Here it is a key in the dictionary flags.",
      3,
    ),
  ),
  task(
    [
      "They know you",
      "Begin a talk with a line that fits to what has happened.",
      "Nothing breaks a world faster than somebody who greets you like a stranger, although you have just helped them.",
      "“Did you look on the pier?”",
    ],
    guide(
      "start_of",
      ["Script", "main.gd", "start_of"],
      "tutorials/scripting/gdscript/gdscript_basics.html",
      [
        [
          "In main.gd, write start_of. It asks the flags, and gives back the name of a line.",
          script("main.gd", "start_of"),
          code("5-s2", "main.gd", "func start_of", 'return "start"'),
        ],
        [
          "In dialog.gd, let open take this name.",
          script("dialog.gd", "open"),
          code("5-s2", "dialog.gd", "func open", "say(start)"),
        ],
        ["Run the scene, and talk to the mole two times.", RUN],
      ],
      "Let the owl greet you differently the second time.",
      [
        [
          "Always the same line comes.",
          "The question for the latest thing has to come first. The first return wins.",
        ],
        [
          "Error: Invalid access to key 'wait'.",
          "This line has to be in the talk of the mole, and not in another one.",
        ],
      ],
    ),
    quiz(
      "Two things have happened. Which line should start_of ask for first?",
      "The one for the latest thing",
      ["The one for the first thing", "It does not matter"],
      "The function ends at the first return.",
      1,
    ),
  ),
  task(
    [
      "A list of promises",
      "Show open quests on the screen.",
      "After a break, players come back and ask: what did I want to do? The list answers it in one look.",
      "[  ] Find the glasses of the mole",
    ],
    guide(
      "quests",
      ["Script", "main.gd", "show_all"],
      CLASS + "dictionary.html",
      [
        [
          "In talks.gd, write the texts of the quests, and give a line quest.",
          script("talks.gd", "QUESTS"),
          code("6-s1", "talks.gd", "const QUESTS", "}"),
        ],
        [
          "In main.gd, open a quest when its line is said, and write the list.",
          script("main.gd", "show_all"),
          code("6-s1", "main.gd", "func show_all", "Talks.QUESTS"),
        ],
        ["Run the scene, and promise it.", RUN],
      ],
      "Write the quest as a task: “Find …”. Compare it with “The mole has lost …”. Which one helps more?",
      [
        [
          "The quest appears without a promise.",
          "quest belongs to the line that follows the answer, and not to the question.",
        ],
        [
          "The list grows with each talk.",
          "Keep quests in a dictionary, so that each name exists only once.",
        ],
      ],
    ),
    quiz(
      "What makes a good text for a quest?",
      "It says what to do",
      ["It tells the whole story", "It is a riddle"],
      "The story was told already. The list only reminds.",
      2,
    ),
  ),
  task(
    [
      "Lost and found",
      "Pick up the glasses, and bring them back.",
      "Now the circle closes: a wish, a way, a find, and a thank you. Most quests in the world are built like this.",
      "“Now I see: you are a fox!”",
    ],
    guide(
      "pick_up",
      ["Script", "main.gd", "pick_up"],
      CLASS + "area2d.html",
      [
        [
          "In main.gd, listen to each thing, and put it into the bag.",
          script("main.gd", "pick_up"),
          code("6-s2", "main.gd", "func pick_up", "show_all"),
        ],
        [
          "In talks.gd, write the line found. It takes the glasses, and closes the quest.",
          script("talks.gd", "ALL"),
          code("6-s2", "talks.gd", '"found":'),
        ],
        [
          "Run the scene: promise, find, and bring.",
          RUN,
          { see: "[x] Find the glasses of the mole" },
        ],
      ],
      "Pick up the glasses before you talk to the mole. Does the story still make sense?",
      [
        [
          "The glasses stay in the bag for ever.",
          "The line found needs take, and happen has to erase it.",
        ],
        [
          "I can pick up a thing two times.",
          "queue_free has to remove it from the scene.",
        ],
      ],
    ),
    quiz(
      "A player finds the glasses before the mole has asked for them. What should happen?",
      "The mole is happy at once",
      ["The glasses disappear", "The mole asks for them first, and then waits"],
      "Players do things in their own order. Ask for the glasses before the flag.",
      2,
    ),
  ),
  task(
    [
      "Kind or rude",
      "Let words have a result: the gull opens the pier, or wants a shell.",
      "If both answers lead to the same place, players notice it. A detour is enough to make words matter.",
      "“Captain! You said captain!”",
    ],
    guide(
      "liking",
      ["Script", "main.gd", "happen"],
      CLASS + "collisionshape2d.html",
      [
        [
          "In talks.gd, write two ways for the gull. Both of them open the pier in the end.",
          script("talks.gd", "ALL"),
          code("7-s1", "talks.gd", '"please":', '"shell": {'),
        ],
        [
          "In main.gd, count liking, and open the gate with the flag pier.",
          script("main.gd", "show_all"),
          code("7-s1", "main.gd", "$Gate/Shape", "$Gate.visible"),
        ],
        ["Run the scene two times, and try both ways.", RUN],
      ],
      "Is the rude way a punishment, or a little adventure? Ask somebody who has played it.",
      [
        [
          "The gate is gone, but the fox still bumps into it.",
          "Hiding does not change the shape. Set disabled, too.",
        ],
        [
          "Godot complains about changing a shape.",
          "Use set_deferred, so that it happens after the physics.",
        ],
      ],
    ),
    quiz(
      "Somebody was rude to the gull, and wants to go on. What must the game never do?",
      "Lock the player out for ever",
      ["Remember what was said", "Ask for something in return"],
      "There always has to be a way, even if it is longer.",
      3,
    ),
  ),
  task(
    [
      "Signs above their heads",
      "Show who has something new to say.",
      "Nobody likes to ask everybody again and again. A small sign saves the way, and makes curious.",
      "“!” above the mole, and “?” when you have the glasses.",
    ],
    guide(
      "sign_of",
      ["Script", "main.gd", "sign_of"],
      "tutorials/scripting/gdscript/gdscript_basics.html",
      [
        [
          "In main.gd, set the sign of each person in show_all.",
          script("main.gd", "show_all"),
          code("7-s2", "main.gd", "for person in $People", "sign_of"),
        ],
        [
          "Write sign_of. It asks start_of how the talk would begin.",
          script("main.gd", "sign_of"),
          code("7-s2", "main.gd", "func sign_of", 'return ""'),
        ],
        ["Run the scene, and follow the signs.", RUN],
      ],
      "Play once without the signs. What do you look at now that you did not see before?",
      [
        [
          "A sign stays although everything is said.",
          "Call show_all after each line.",
        ],
        [
          "The sign and the talk do not fit together.",
          "Do not keep a second memory for the signs. Ask start_of for both.",
        ],
      ],
    ),
    quiz(
      "Why does sign_of call start_of, and not the flags?",
      "Then the sign always fits to the talk",
      ["Flags cannot be read two times", "start_of is shorter"],
      "One place decides, and both use it.",
      1,
    ),
  ),
  task(
    [
      "The harbor remembers",
      "Save the story after each line.",
      "A story is lost easily: a phone rings, a battery is empty. Here, nothing has to be saved by hand.",
      "The same harbor, tomorrow.",
    ],
    guide(
      "save_game",
      ["Script", "main.gd", "save_game"],
      "tutorials/io/saving_games.html",
      [
        [
          "In main.gd, write four values into a file: flags, quests, bag and liking.",
          script("main.gd", "save_game"),
          code("8-s1", "main.gd", "func save_game", "store_string"),
        ],
        [
          "Write load_game. Things that were found already have to go.",
          script("main.gd", "load_game"),
          code("8-s1", "main.gd", "func load_game", "queue_free"),
        ],
        ["Run the scene, promise something, close it, and run it again.", RUN],
      ],
      "Close the game in the middle of a talk. What is saved, and is this fair?",
      [
        [
          "The glasses lie there again after loading.",
          "Look into the bag and the quests, and remove what was found.",
        ],
        [
          "Error while loading an old file.",
          "Ask whether the file has the keys that you need before you use them.",
        ],
      ],
    ),
    quiz(
      "Where the signs are is not saved. Why does it still work?",
      "They are worked out from the flags",
      ["They are always the same", "Godot saves them by itself"],
      "Save only what you cannot work out again.",
      2,
    ),
  ),
  task(
    [
      "Two endings",
      "End the story in a way that fits to what was said.",
      "At the end, the harbor looks back at you. This is the moment in which every small answer gets its meaning.",
      "“The captain salutes you.”",
    ],
    guide(
      "await",
      ["Script", "main.gd", "finish"],
      "tutorials/scripting/gdscript/gdscript_basics.html",
      [
        [
          "In talks.gd, write both endings.",
          script("talks.gd", "ENDS"),
          code("8-s2", "talks.gd", "const ENDS", "}"),
        ],
        [
          "In main.gd, write finish. It waits until the box is closed, and stops the fox.",
          script("main.gd", "finish"),
          code("8-s2", "main.gd", "func finish", "End.show"),
        ],
        ["Run the scene, and find both endings.", RUN],
      ],
      "Write a third ending for somebody who never talked to the owl.",
      [
        [
          "The words cover the last line of the mole.",
          "Wait with await until the signal closed comes.",
        ],
        [
          "Enter starts a new talk, and not a new game.",
          "Set busy, so that the fox does not take the key.",
        ],
      ],
      "We let a program play both ways from the first step to the end, with real keys. It found that Enter talked to the mole again at the end, because the fox took the key first.",
    ),
    quiz(
      "What decides which ending comes?",
      "liking, which has changed with your answers",
      ["Chance", "How fast you were"],
      "The end was made on the way.",
      1,
    ),
  ),
];

export default lessonsOf("dialogue-and-quests-in-godot", tasks);
