// Tutorials: C# for Game Developers. Snail Post, a small game in the terminal, grows from
// one line to classes, saved results and tests. Shorthand is documented in common.mjs, and
// `second` is the other task of a lesson. Every step was done in Visual Studio Code with
// .NET 11 and filmed (scripts/videos/vscode). The videos show the same steps.
import { codeOf, lessonsOf, quiz, taskOf } from "./code-lessons.mjs";
import { projects } from "./snail-post.mjs";

const M = "https://learn.microsoft.com/en-us/dotnet/csharp/";
const RUN = "Terminal ▸ dotnet run";
const pre = [
  "Visual Studio Code and the .NET SDK, version 11. Both are free, on Windows, macOS or Linux",
  "Nothing else. The game runs in the terminal, without an engine",
];
const at = (file, more) => `Explorer ▸ ${file}${more ? " ▸ " + more : ""}`;
const code = codeOf(projects, { cs: "csharp" });
const whole = (task, file = "Program.cs") => code.whole(task, file);
const part = (task, first, last, file = "Program.cs") =>
  code.part(task, file, first, last);
const piece = (task, from, to) => code.piece(task, "Program.cs", from, to);
const run = (text, see) => [text, RUN, { see }];
const task = taskOf(pre, M);
const program = (more) => ["Explorer", "Program.cs", more];

const tasks = [
  task(
    [
      "Your first program",
      "Make a C# project, start it, and let it say two sentences of your own.",
      "Unity, Godot and many tools for games speak C#. In a small program without an engine, you learn the language itself, and nothing is in the way.",
      "A program that greets you in the terminal.",
    ],
    [
      "dotnet new",
      ["Terminal", "dotnet new console"],
      "tour-of-csharp/",
      [
        [
          "Make an empty folder with the name SnailPost, and open it with File ▸ Open Folder. Then open a terminal.",
          "Terminal ▸ New Terminal",
        ],
        [
          "Write this and press Enter. It makes a project with the name of the folder.",
          "Terminal ▸ dotnet new console",
          { code: ["powershell", "dotnet new console"] },
        ],
        [
          "Open Program.cs. Replace its text with these lines, and save. A line that begins with // is a note for people.",
          at("Program.cs"),
          whole("1-s1"),
        ],
        [
          "Go back to the terminal, and start the program.",
          RUN,
          {
            code: ["powershell", "dotnet run"],
            see: "Both sentences, one below the other.",
          },
        ],
      ],
      "Change a sentence, save, and start it again. The new text appears.",
      [
        [
          "The terminal does not know the word dotnet.",
          "The .NET SDK is missing. Install it from dotnet.microsoft.com, then close Visual Studio Code and open it again.",
        ],
        [
          "The old text appears.",
          "The file is not saved. A dot on the tab shows that. Press Ctrl+S.",
        ],
      ],
      "The folders bin and obj are made by .NET. You never have to open them.",
    ],
    quiz(
      "What does dotnet run do?",
      "It builds the project in this folder and starts it",
      ["It only checks the spelling", "It starts the last program you closed"],
      "C# is translated before it runs. dotnet run does both in one go.",
    ),
  ),
  task(
    [
      "Names and numbers",
      "Keep a name, two numbers and a yes or no in variables, and calculate with them.",
      "A game is a pile of values that change: life, coins, speed. Each one has a name and a type.",
      "Five lines about the snail, with values that the program worked out.",
    ],
    [
      "int, double, bool, string",
      program("string name"),
      "language-reference/builtin-types/built-in-types",
      [
        [
          "Replace the second greeting with these four values. The word in front is the type, and it never changes.",
          at("Program.cs"),
          part("1-s2", "string name", "bool raining"),
        ],
        [
          "Add this below them. += adds to what is there.",
          at("Program.cs"),
          part("1-s2", "letters += 2"),
        ],
        [
          "Show the values. A $ in front of the text lets you write a value in curly brackets.",
          at("Program.cs"),
          part("1-s2", "{name} carries", "10 / speed"),
        ],
        [
          "Add the last line. Two whole numbers give a whole number, and % gives what is left.",
          at("Program.cs"),
          part("1-s2", "Each of 3"),
        ],
        run(
          "Save, and start it.",
          "7 letters, 20 minutes, and one letter that is left.",
        ),
      ],
      "Set letters to 10. Now each house gets 4, and none is left, because 10 and 2 more are 12.",
      [
        [
          "The text shows {name} with the brackets.",
          "The $ in front of the quotation mark is missing.",
        ],
        [
          "7 / 2 gives 3, and you want 3.5.",
          "Write 7 / 2.0. With one number that has a point, the answer keeps its places after the point.",
        ],
      ],
      "In Unity, most numbers with a point are float. You write an f behind them, such as 0.5f.",
    ],
    quiz(
      "What is 7 % 3?",
      "1, because it is what is left after dividing",
      ["2, because 3 goes into 7 twice", "2.33"],
      "Games use % for everything that repeats, such as every third step.",
      3,
    ),
  ),
  task(
    [
      "Ask the player",
      "Read a name and a number from the keyboard.",
      "Until now, the program talked and you listened. A game begins when the player can answer.",
      "The snail has the name that you give it, and carries as many letters as you say.",
    ],
    [
      "Console.ReadLine",
      program("Console.ReadLine"),
      "programming-guide/types/how-to-convert-a-string-to-a-number",
      [
        [
          "Take out the four values and all lines below them. Ask for the name instead. Write stays on its line, and ReadLine waits until Enter is pressed.",
          at("Program.cs"),
          part("2-s1", "What is the name", "string name"),
        ],
        [
          "Ask for a number. What a player writes is always text, and TryParse tries to make a number from it.",
          at("Program.cs"),
          part("2-s1", "How many letters", "Is that a number"),
        ],
        ["Show the result.", at("Program.cs"), part("2-s1", "{name} carries")],
        run(
          "Save and start it. Write a name and a 4.",
          "True, and the snail carries 4 letters.",
        ),
        run(
          "Start it once more, and write abc in place of the number.",
          "False and 0 letters, but no crash.",
        ),
      ],
      "Press Enter without a name. The program goes on, but the name is empty. The next task repairs that.",
      [
        [
          "You cannot write anything.",
          "Click into the terminal first. The keyboard belongs to the part of the window that you clicked last.",
        ],
        [
          "A yellow warning says something about null.",
          'ReadLine can give nothing at all. ?? "" says what to take in that case.',
        ],
      ],
      "int.Parse without Try stops the whole program when the text is no number. For everything that people write, take TryParse.",
    ],
    quiz(
      "A player writes abc. What does int.TryParse give back?",
      "false, and the number is 0",
      ["An error that ends the program", "The number of letters, 3"],
      "It answers with yes or no, and puts the number behind the word out.",
      1,
    ),
  ),
  task(
    [
      "if, else and switch",
      "Repair wrong answers, and let chance choose the weather.",
      "Every rule of a game begins with a question: is the door locked, is the life at zero, is it raining?",
      "The game takes any answer, and a rainy day gives the snail more energy.",
    ],
    [
      "if and switch",
      program("if"),
      "language-reference/statements/selection-statements",
      [
        [
          "Add this below the line that reads the name. == compares, and a single = would change the name.",
          at("Program.cs"),
          part("2-s2", 'if (name == "")'),
        ],
        [
          "Put this in place of the line with “Is that a number?”. ! means not, and || means or. Only one of the two blocks runs.",
          at("Program.cs"),
          piece("2-s2", "if (!isNumber)", "\nstring weather"),
        ],
        [
          "Put the weather in place of the last line. Next(3) gives 0, 1 or 2, and _ stands for everything else.",
          at("Program.cs"),
          part("2-s2", "string weather", "};"),
        ],
        [
          "Add the energy. A question with ? and : fits on one line: rain gives 12, all else gives 8.",
          at("Program.cs"),
          part("2-s2", "int energy", "There is {weather}"),
        ],
        run(
          "Save and start it a few times. Try 9 letters, and try abc.",
          "Two different answers to the wrong numbers, and weather that changes.",
        ),
      ],
      "On rainy days, the snail has 12 energy, and else 8.",
      [
        [
          "An error says that a string cannot become a bool.",
          "There is a single = in the if. Write == to compare.",
        ],
        [
          "The weather is never rain.",
          "Next(3) never gives 3. If you wrote 3 => instead of _ =>, that line is never used.",
        ],
      ],
    ],
    quiz(
      "Which numbers can Random.Shared.Next(3) give?",
      "0, 1 and 2",
      ["1, 2 and 3", "0, 1, 2 and 3"],
      "The upper end is never reached. For a dice, write Next(1, 7).",
      3,
    ),
  ),
  task(
    [
      "A walk with while",
      "Let the snail walk until all letters are delivered, or until it is tired.",
      "Nobody knows how many steps a round has. A while loop goes on as long as its question is true.",
      "The snail walks, delivers a letter every three meters, and the program says how it ended.",
    ],
    [
      "while",
      program("while"),
      "language-reference/statements/iteration-statements",
      [
        [
          "Add these lines at the end. && means that both must be true, so one reason is enough to stop.",
          at("Program.cs"),
          {
            code: [
              "csharp",
              "int way = 0;\nwhile (letters > 0 && energy > 0)\n{\n    energy -= 1;\n    way += 1;\n}",
            ],
          },
        ],
        [
          "Put the houses into the loop, below way += 1. After 3, 6 and 9 meters, nothing is left when you divide by 3.",
          at("Program.cs"),
          part("3-s1", "if (way % 3", "    }"),
        ],
        [
          "Below the loop, say how it ended.",
          at("Program.cs"),
          part("3-s1", "All letters are there!"),
        ],
        run(
          "Save and start it with 2 letters.",
          "One letter after 3 meters, one after 6, and all are there.",
        ),
        run(
          "Start it with 5 letters.",
          "The snail falls asleep. Five houses need 15 energy.",
        ),
      ],
      "Two letters always arrive, and five never do.",
      [
        [
          "The program never ends.",
          "Nothing in the loop changes its question. Press Ctrl+C in the terminal, and look for energy -= 1.",
        ],
        [
          "A letter is delivered with every step.",
          "The two lines are not in the curly brackets of the if.",
        ],
      ],
    ],
    quiz(
      "while (letters > 0 && energy > 0). When does it stop?",
      "As soon as one of the two is 0",
      ["Only when both are 0", "After exactly 12 rounds"],
      "&& needs both to be true. One no ends the loop.",
      1,
    ),
  ),
  task(
    [
      "Draw with for loops",
      "Draw the garden with two loops, one in the other one.",
      "Maps, chess boards and pixels all work like this: row by row, and in each row from left to right.",
      "Three rows of grass with five houses.",
    ],
    [
      "for",
      program("for"),
      "language-reference/statements/iteration-statements",
      [
        [
          "Write this loop above int way. It counts the rows 0, 1 and 2. WriteLine without a text only ends the line.",
          at("Program.cs"),
          {
            code: [
              "csharp",
              "for (int row = 0; row < 3; row++)\n{\n    Console.WriteLine();\n}",
            ],
          },
        ],
        [
          "Put a second loop into it, above WriteLine. For every row, it goes through all 16 places.",
          at("Program.cs"),
          {
            code: [
              "csharp",
              '    for (int meter = 0; meter <= 15; meter++)\n    {\n        Console.Write(". ");\n    }',
            ],
          },
        ],
        run("Save and start it.", "Three rows with 16 points each."),
        [
          "Now replace the line with the point. Houses are only in the middle row, on every third meter.",
          at("Program.cs"),
          part("3-s2", "bool house", 'house ? "^ "'),
        ],
        run("Save and start it again.", "Five houses in the middle row."),
      ],
      "The houses are at 3, 6, 9, 12 and 15, exactly where the letters are delivered.",
      [
        [
          "Every point is on its own line.",
          "Write stays on the line, and WriteLine begins a new one. The inner loop needs Write.",
        ],
        [
          "There is a house at the very left.",
          "0 % 3 is 0, too. That is why the line asks for meter > 0.",
        ],
      ],
    ],
    quiz(
      "for (int i = 0; i < 3; i++). Which values does i have?",
      "0, 1 and 2",
      ["1, 2 and 3", "0, 1, 2 and 3"],
      "It begins at 0 and stops before 3. Places in lists count the same way.",
      2,
    ),
  ),
  task(
    [
      "Your own methods",
      "Give the drawing a name, and use it twice.",
      "The same lines in two places become two different lines sooner or later. A method keeps them in one place.",
      "The garden is drawn before and after the walk, with the snail in it.",
    ],
    [
      "void",
      program("DrawGarden"),
      "programming-guide/classes-and-structs/methods",
      [
        [
          "Take the two loops out, and write them at the end of the file as a method. void means that it gives nothing back, and snail is what it needs to know.",
          at("Program.cs"),
          piece("4-s1", "void DrawGarden"),
        ],
        [
          "Call it where the loops were. The snail starts at meter 0.",
          at("Program.cs"),
          part("4-s1", "DrawGarden(0);"),
        ],
        [
          "Call it once more below the walk, with the way that the snail has made.",
          at("Program.cs"),
          part("4-s1", "DrawGarden(way);"),
        ],
        run(
          "Save and start it.",
          "Two gardens. In the second one, the snail stands where it stopped.",
        ),
      ],
      "Change ^ into H in one place. Both gardens change.",
      [
        [
          "An error says that a name does not exist.",
          "C# sees the difference between DrawGarden and drawGarden. Write both the same way.",
        ],
        [
          "Nothing is drawn.",
          "A method only runs when it is called. Look for DrawGarden(0); with the brackets.",
        ],
      ],
      "In Unity, Start and Update are such methods. You write them, and the engine calls them.",
    ],
    quiz(
      "void DrawGarden(int snail). What is snail?",
      "A value that you hand over with each call",
      [
        "A variable that every part of the program can change",
        "The number of gardens",
      ],
      "In DrawGarden(way), snail gets the value of way for this one call.",
    ),
  ),
  task(
    [
      "An answer from a method",
      "Write a method that asks until the answer is good, and gives it back.",
      "Players write anything. When one method takes care of it, the rest of the game can trust its numbers.",
      "The game asks again after a wrong answer, and one line is enough for each new question.",
    ],
    [
      "return",
      program("AskNumber"),
      "language-reference/statements/jump-statements",
      [
        [
          "Write this method at the end of the file. int in front says what comes back, and return ends the loop and the method.",
          at("Program.cs"),
          piece("4-s2", "int AskNumber("),
        ],
        [
          "Take out all lines from “How many letters” to the end of the else if. Write this one line instead.",
          at("Program.cs"),
          part("4-s2", 'int letters = AskNumber("'),
        ],
        run(
          "Save and start it. Answer with abc, then with 9, then with 2.",
          "It asks three times, and goes on with 2.",
        ),
      ],
      "The program is shorter than before, and stricter.",
      [
        [
          "An error says that not all code paths return a value.",
          "There is a way through the method without return. With while (true), that cannot happen, so look at that line.",
        ],
        [
          "It asks forever, even for good numbers.",
          "Compare the two signs: number >= from, and number <= to.",
        ],
      ],
    ],
    quiz(
      "What happens after return number;?",
      "The method ends at once, and the caller gets the number",
      ["The loop begins its next round", "The number is written on the screen"],
      "Lines below it are not reached any more. That is why no break is needed.",
      3,
    ),
  ),
  task(
    [
      "A bag of letters",
      "Keep the names of four animals in a list, and let the player choose the next one.",
      "One variable for each enemy, coin or letter does not work, because you do not know how many there will be.",
      "A bag with a numbered list that gets shorter with each letter.",
    ],
    [
      "List",
      program("List<string> bag"),
      "tour-of-csharp/tutorials/list-collection",
      [
        [
          "The game changes a lot now. Take out everything between the name and AskNumber. Write the list there. Add puts one more at its end.",
          at("Program.cs"),
          part("5-s1", "List<string> bag", "int energy"),
        ],
        [
          "Add the round. Count is the number of things in the list, and the first one has the place 0, so people see i + 1.",
          at("Program.cs"),
          {
            code: [
              "csharp",
              'while (bag.Count > 0 && energy > 0)\n{\n    for (int i = 0; i < bag.Count; i++)\n        Console.WriteLine($"{i + 1}. {bag[i]}");\n}',
            ],
          },
        ],
        [
          "Put this into the round, below the inner loop. The player writes 1 for the first name, and the list wants 0, so take 1 away.",
          at("Program.cs"),
          part("5-s1", "int choice", "is happy about"),
        ],
        [
          "Say below the round how it ended.",
          at("Program.cs"),
          part("5-s1", "All letters are there!"),
        ],
        run(
          "Save, start it, and choose 1 again and again.",
          "The list gets shorter, and at the end all letters are there.",
        ),
      ],
      "Add a fifth animal with another bag.Add. The rest works without a change, but the energy is not enough any more.",
      [
        [
          "ArgumentOutOfRangeException",
          "The program asked for a place that the list does not have. In a list with 4 things, the last place is 3.",
        ],
        [
          "The list is written without an end.",
          "The lines that ask and take one letter out are missing, or they are below the round.",
        ],
      ],
    ],
    quiz(
      "A list has 4 names. Which one is bag[3]?",
      "The last one",
      ["The third one", "None, that is an error"],
      "Places begin at 0: 0, 1, 2 and 3.",
      1,
    ),
  ),
  task(
    [
      "Who lives where",
      "Look up the house of each animal in a dictionary, and make the way matter.",
      "Prices, damage and addresses belong to a name. A dictionary finds them by that name, without searching.",
      "The order of the letters decides if the energy is enough.",
    ],
    [
      "Dictionary",
      program("Dictionary<string, int> garden"),
      "language-reference/builtin-types/collections",
      [
        [
          "Write the addresses above the list: a name, and the meter at which it lives.",
          at("Program.cs"),
          part("5-s2", "Dictionary<string, int> garden", "};"),
        ],
        [
          "Change the values for the round. Fox has a letter, but no address. That is on purpose.",
          at("Program.cs"),
          part("5-s2", "List<string> bag", "int place"),
        ],
        [
          "Put this in place of energy -= 3. TryGetValue asks first and never fails. continue goes on with the next round.",
          at("Program.cs"),
          part("5-s2", "if (!garden.TryGetValue", "place = meter"),
        ],
        [
          "Write DrawGarden above AskNumber, and call it at the start of each round. foreach goes through all addresses.",
          at("Program.cs"),
          piece("5-s2", "void DrawGarden", "int AskNumber("),
        ],
        run(
          "Save and start it. Choose Fox first, and then the others.",
          "The letter to Fox goes back, and the way to the others costs energy.",
        ),
      ],
      "Visit them from left to right: Frog, Mole, Owl, Bee. That costs 13 of 15. Any large detour is too much.",
      [
        [
          "KeyNotFoundException",
          "garden[animal] was used with a name that is not in it. Ask with TryGetValue.",
        ],
        [
          "The energy goes up.",
          "Math.Abs is missing. It turns -4 into 4, because a way back is a way, too.",
        ],
      ],
    ],
    quiz(
      "When do you take a dictionary, and not a list?",
      "When you look something up by its name",
      [
        "When there are more than ten things",
        "When the order of the things is important",
      ],
      "A list answers what is at place 3. A dictionary answers where Mole lives.",
      2,
    ),
  ),
  task(
    [
      "A class for letters",
      "Put everything that belongs to a letter into one class.",
      "A name here and its address there fall apart sooner or later. A class keeps them together, and knows what to do with them.",
      "The bag is full of objects, and each one knows its own way.",
    ],
    [
      "class",
      ["Explorer", "Letter.cs", "class Letter"],
      "fundamentals/types/classes",
      [
        [
          "Make the file Letter.cs next to Program.cs. Paste this and save. The part with the name of the class is the constructor: it fills in a new letter.",
          "Explorer ▸ New File",
          whole("6-s1", "Letter.cs"),
        ],
        [
          "In Program.cs, take out the dictionary, the list and bag.Add. Write this instead. Each new makes one more object from the same plan.",
          at("Program.cs"),
          part("6-s1", "List<Letter> bag", "];"),
        ],
        [
          "Change the round. A letter tells its name with .To and its way with .WayFrom.",
          at("Program.cs"),
          piece("6-s1", "while (bag", "Console.WriteLine(bag.Count == 0"),
        ],
        [
          "In DrawGarden, go through the letters in the bag, and not through the dictionary.",
          at("Program.cs"),
          part("6-s1", "foreach (Letter letter"),
        ],
        run(
          "Save both files and start it.",
          "The list now shows how far each animal is away.",
        ),
      ],
      "Houses without a letter are not drawn any more, so you see at once who is still waiting.",
      [
        [
          "An error says that Letter could not be found.",
          "Letter.cs is not saved, or it is in another folder than Program.cs.",
        ],
        [
          "An error says that To cannot be assigned to.",
          "{ get; } allows a value only in the constructor. That protects the address from mistakes.",
        ],
      ],
      "A script in Unity is a class, too. There you do not write new, because the engine makes the object when the scene begins.",
    ],
    quiz(
      "What is the difference between a class and an object?",
      "The class is the plan, and each object is made from it",
      [
        "A class is faster than an object",
        "An object can have methods, and a class cannot",
      ],
      "There is one class Letter, and four letters in the bag.",
      1,
    ),
  ),
  task(
    [
      "Three kinds of letters",
      "Add a heavy parcel and an express letter that change only what is special about them.",
      "Games are full of things that are nearly the same. A child class takes over everything, and changes one or two answers.",
      "Points, and a puzzle: heavy things first, or the express letter?",
    ],
    [
      "virtual and override",
      ["Explorer", "Kinds.cs", "override"],
      "fundamentals/object-oriented/inheritance",
      [
        [
          "Add these lines to the class in Letter.cs. virtual means that a child may answer differently.",
          at("Letter.cs"),
          part("6-s2", "// Other kinds", "Points", "Letter.cs"),
        ],
        [
          "Make Kinds.cs. The colon says from which class it comes, base fills in the parent, and override is the new answer.",
          "Explorer ▸ New File",
          whole("6-s2", "Kinds.cs"),
        ],
        [
          "In Program.cs, make the letter to Mole an Express, and the one to Bee a Parcel. Both fit into the same list. Add points and number.",
          at("Program.cs"),
          part("6-s2", "List<Letter> bag", "int number"),
        ],
        [
          "Change the middle of the round. Sum adds up the weight of everything in the bag.",
          at("Program.cs"),
          part("6-s2", "int choice", "is happy"),
        ],
        [
          "Let the list show the kind of each letter.",
          at("Program.cs"),
          part("6-s2", "GetType().Name"),
        ],
        run(
          "Save all files and start it. Choose Mole, Bee, Owl and Frog.",
          "75 points, and the energy is used up exactly.",
        ),
      ],
      "The round never asks what kind of letter it is. It only asks for Weight and Points.",
      [
        [
          "The parcel gives only 10 points.",
          "The word override is missing. Then the parent still answers.",
        ],
        [
          "An error says that there is no argument that corresponds to to.",
          "The child must hand its values to the parent: : base(to, meter).",
        ],
      ],
    ],
    quiz(
      "What does override do?",
      "The child gives its own answer in place of the one of its parent",
      [
        "It makes a second method with the same name for all classes",
        "It removes the method from the parent",
      ],
      "The other letters still use the answer in Letter.",
      1,
    ),
  ),
  task(
    [
      "Read an error message",
      "Find and repair two mistakes: one before the start, and one in the middle of the game.",
      "Everybody makes mistakes, every day. Those who can read the message need a minute, and the others an evening.",
      "The game runs again, and you know where to look next time.",
    ],
    [
      "Error message",
      ["Terminal", "error CS1003"],
      "language-reference/compiler-messages/",
      [
        [
          "Open the project for the start of this task. It has two mistakes. Start it.",
          RUN,
          {
            see: "error CS1003, and in brackets the place in Program.cs: the line, and the letter in it.",
          },
        ],
        [
          "Go to that line with Ctrl+G. The computer expected something at the end of it. Write the missing semicolon, and save.",
          at("Program.cs"),
          part("7-s1", "int points = 0;"),
        ],
        run(
          "Start it again, and choose 4, the last letter.",
          "It crashes. The first line says what happened, and the lines below say where.",
        ),
        [
          "Read the list from the top. The first line with a file of yours is the interesting one. Go to that line of Program.cs, and take 1 away.",
          at("Program.cs"),
          part("7-s1", "Letter letter = bag[choice - 1];"),
        ],
        run(
          "Save, start it, and choose 4 once more.",
          "Owl gets the letter, and the game goes on.",
        ),
      ],
      "Both mistakes are repaired, and the last letter works like all others.",
      [
        [
          "The line in the message looks completely fine.",
          "Look at the line above it. A missing sign is often noticed only one line later.",
        ],
        [
          "There are 20 errors at once.",
          "Repair only the first one, and start again. The others are often just echoes of it.",
        ],
      ],
      "An error with a number, such as CS1003, comes before the start. An exception comes while the game runs. Search for its name together with C#.",
    ],
    quiz(
      "A crash shows a list of ten lines. Where do you look first?",
      "At the message on top, and then at the first line with a file of yours",
      [
        "At the last line, because it is the newest",
        "At a random line, they all say the same",
      ],
      "The top is the place where it happened. Below are those who called it.",
      1,
    ),
  ),
  task(
    [
      "Remember the best result",
      "Save the best result and the number of days in a file, and read them at the next start.",
      "A player who loses everything overnight does not come back. And a broken file must not break the game.",
      "Day 2 begins with the best result of day 1.",
    ],
    [
      "JsonSerializer",
      ["Explorer", "Save.cs", "JsonSerializer"],
      "https://learn.microsoft.com/en-us/dotnet/standard/serialization/system-text-json/how-to",
      [
        [
          "Make Save.cs, paste this and save. JSON turns an object into text, and back into an object. try watches over lines that can fail, and catch says what happens then.",
          "Explorer ▸ New File",
          whole("7-s2", "Save.cs"),
        ],
        [
          "In Program.cs, load it below the title.",
          at("Program.cs"),
          part("7-s2", "Save save", "The best result"),
        ],
        [
          "Change and write it when the round is over.",
          at("Program.cs"),
          part("7-s2", "save.Days += 1", "save.Write()"),
        ],
        run(
          "Save, and play two rounds.",
          "The second one is day 2, and it knows your points.",
        ),
        [
          "Open save.json. Write some letters into it, save, and start the game.",
          at("save.json"),
          { see: "A sentence says that it cannot be read, and day 1 begins." },
        ],
      ],
      "The game starts without a file, with a good file, and with a broken one.",
      [
        [
          "It is always day 1.",
          "save.Write() is missing, or you closed the game before the end of the round.",
        ],
        [
          "The values in the file are all 0.",
          "Only public properties with get and set are saved. A private one is left out without a word.",
        ],
      ],
      "In Unity, write to Application.persistentDataPath, and in Godot to user://. The folder of a finished game is often locked.",
    ],
    quiz(
      "Why does the game catch the JsonException?",
      "A broken file should cost the results, but not the whole game",
      [
        "It makes the file smaller",
        "JSON always causes an exception at the first start",
      ],
      "Catch only what you can answer. Everything else should be seen, so that you can repair it.",
      3,
    ),
  ),
  task(
    [
      "Move with the arrow keys",
      "Make a map, and walk through it with single keys.",
      "Now all parts come together: classes, lists, loops and a file. The rules move into a class of their own, away from the screen.",
      "A small game with hedges and water, which reacts at once to each key.",
    ],
    [
      "Console.ReadKey",
      ["Explorer", "Program.cs", "Console.ReadKey"],
      "language-reference/statements/selection-statements#the-switch-statement",
      [
        [
          "A letter does not need a meter any more, because the house is on the map. Change Letter.cs and save.",
          at("Letter.cs"),
          whole("8-s1", "Letter.cs"),
        ],
        [
          "Change Kinds.cs in the same way. The parcel weighs 1 now, but with each step.",
          at("Kinds.cs"),
          whole("8-s1", "Kinds.cs"),
        ],
        [
          "Make Game.cs. These are the rules: the map, and what a step does. There is no Console in it.",
          "Explorer ▸ New File",
          whole("8-s1", "Game.cs"),
        ],
        [
          "Replace Program.cs. ReadKey waits for one key, without Enter. SetCursorPosition writes over the old picture, so nothing scrolls.",
          at("Program.cs"),
          whole("8-s1"),
        ],
        run(
          "Save all files, start it, and walk with the arrow keys. Escape ends it.",
          "The snail moves, and the letters bring points. Water costs 3 energy.",
        ),
      ],
      "All four letters can be delivered with 70 energy. Frog, Mole, Bee and Owl is a good order.",
      [
        [
          "The picture is torn.",
          "The terminal is too small. Pull it up until all lines fit.",
        ],
        [
          "Letters from an old picture stay at the end of a line.",
          "The new text is shorter. PadRight fills it with spaces.",
        ],
      ],
      "A mistake hides in Game.cs. If you walk to the right edge of the garden, the game crashes. The next task finds it.",
    ],
    quiz(
      "Why is there no Console in Game.cs?",
      "So the same rules work with any screen, and can be tested alone",
      [
        "Console only works in the first file",
        "Because classes cannot write text",
      ],
      "You could take Game.cs into Unity or Godot, and draw it there with real pictures.",
      2,
    ),
  ),
  task(
    [
      "Tests that play for you",
      "Write six small unit tests, find the hidden mistake, and repair it.",
      "After each change, you would have to play everything again. A test does it in a second, and never gets tired.",
      "Six lines that all say ok, and a game that cannot be broken at the edge any more.",
    ],
    [
      "dotnet run -- test",
      ["Terminal", "dotnet run -- test"],
      "language-reference/operators/lambda-expressions",
      [
        [
          "Make Tests.cs. Walk plays a new game from a text of steps, and Check compares. () => is a small method without a name, which Check runs when it wants.",
          "Explorer ▸ New File",
          whole("8-s2", "Tests.cs"),
        ],
        [
          "Write this at the top of Program.cs, above Save. args is what you write behind the start command.",
          at("Program.cs"),
          part("8-s2", 'if (args.Contains("test"))', "}"),
        ],
        [
          "Save, and start the tests. Two dashes and a space come before the word test.",
          "Terminal ▸ dotnet run -- test",
          {
            code: ["powershell", "dotnet run -- test"],
            see: "Five are ok. One is WRONG, with an IndexOutOfRangeException.",
          },
        ],
        [
          "The snail leaves the garden on the right. A row with 20 letters ends at place 19. In Game.cs, write >= in place of > in this line, and save.",
          at("Game.cs"),
          part("8-s2", "x >= Map[y].Length", undefined, "Game.cs"),
        ],
        [
          "Start the tests again.",
          "Terminal ▸ dotnet run -- test",
          { see: "All tests passed." },
        ],
      ],
      "Start the game without test, and walk to the right edge. The snail stops there.",
      [
        [
          "The game starts, and not the tests.",
          "The two dashes are missing. Without them, dotnet keeps the word test for itself.",
        ],
        [
          "A test is wrong after you changed a rule.",
          "Think first about who is right. Sometimes the rule is new, and the test has to follow.",
        ],
      ],
      "Large projects use xUnit or NUnit for this. The idea is the same: play, compare, and report.",
    ],
    quiz(
      "You find a mistake while you play. What is a good first step?",
      "Write a test that shows it, and then repair it",
      [
        "Repair it quickly and forget it",
        "Remove the test that is closest to it",
      ],
      "The test proves that it is gone, and tells you if it ever comes back.",
      1,
    ),
  ),
];

export default lessonsOf("c-for-game-developers", tasks);
