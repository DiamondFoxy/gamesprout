// Tutorials: Publishing & Monetization. A release kit for one small game grows task by task.
// Shorthand is documented in common.mjs, and `second` is the other task of a lesson. Every
// step was done in Visual Studio Code and filmed (scripts/videos/vscode). The game, the
// people and all numbers are made up. No account is opened, and nothing is published.
import { codeOf, lessonsOf, quiz, taskOf } from "./code-lessons.mjs";
import { course, projects } from "./release-kit.mjs";

const pre = [
  "Visual Studio Code, on Windows, macOS or Linux",
  "No account in a store. Everything stays in one folder on your computer",
];
const steam = "https://partner.steamgames.com/doc/";
const web = "https://developer.mozilla.org/en-US/docs/";
const markdown = "https://code.visualstudio.com/docs/languages/markdown";
const task = taskOf(pre, steam);
const { whole, part, piece } = codeOf(projects, {
  js: "javascript",
  md: "markdown",
  svg: "html",
});
const at = (file) => `Explorer ▸ ${file}`;
const NEW = "Explorer ▸ New File";
const look = (file, text, see) => [
  text,
  `Explorer ▸ ${file} ▸ Open in Integrated Browser`,
  { see },
];
const PREVIEW = "Editor ▸ Open Preview to the Side";

const tasks = [
  task(
    [
      "A text that makes people curious",
      "Write the short text and the long text for the page of your game in a store.",
      "People see your game between hundreds of others, and read one sentence. It has to say what they will do.",
      "A page like in a store, with an honest text that begins with the player.",
    ],
    [
      "store.js",
      ["Explorer", "store.js", "short"],
      "store/page/description",
      [
        look(
          "store.html",
          "Open the project. Click store.html with the right mouse button, and choose Open in Integrated Browser. It shows what is in store.js, and what is wrong with it.",
          "A short text full of large words, and five notes below it.",
        ),
        [
          "Write the short text again. Begin with what the player does. Then say what makes it special, as a fact.",
          at("store.js"),
          part("1-s1", "store.js", "short:"),
        ],
        [
          "Add the long text below it: what the game is, what it is not, and how to play it.",
          at("store.js"),
          part("1-s1", "store.js", "about: [", "],"),
        ],
        look(
          "store.html",
          "Save, and load the page again.",
          "Nothing found. Now read it to somebody.",
        ),
      ],
      "Somebody who has never seen the game can say what they would do in it.",
      [
        [
          "You need ten sentences to explain it.",
          "Say only what happens in the first minute. The rest belongs into the long text.",
        ],
        [
          "The page stays empty.",
          "A comma or a quotation mark is missing in store.js. Visual Studio Code marks the place in red.",
        ],
      ],
      "Lantern Moth and its maker Nila Reed are made up. Write about your own game instead, step by step.",
    ],
    quiz(
      "Which short text is the best one?",
      "Build a bridge while the train is already coming",
      [
        "The ultimate bridge experience with stunning graphics",
        "My first game. I hope you like it",
      ],
      "It says what you do, and why it is exciting.",
      2,
    ),
  ),
  task(
    [
      "Find the right people",
      "Choose tags that bring those who like games such as yours.",
      "Stores show your game to people who liked something similar. Wrong tags bring the wrong people, and they are disappointed.",
      "Six tags that are true, from the kind of game to its mood.",
    ],
    [
      "tags",
      ["Explorer", "store.js", "tags"],
      "store/tags",
      [
        [
          "Look at three games that are similar to yours, in any store. Write down the tags that they share.",
          "Paper",
        ],
        look(
          "store.html",
          "Open store.html. The first tags are too few, and two of them fit every game.",
          "Three notes about the tags.",
        ),
        [
          "Write six tags of your own: first the kind of game, then how it feels, and what it looks like.",
          at("store.js"),
          part("1-s2", "store.js", "tags:"),
        ],
        look(
          "store.html",
          "Save, and load the page again.",
          "The notes are gone, and the tags stand beside the text.",
        ),
      ],
      "For each tag, you can name a moment in your game that shows it.",
      [
        [
          "You choose a tag because many people look for it.",
          "They will leave again, and some will be angry. Take only what is true.",
        ],
        [
          "Everything fits a little.",
          "Ask what a fan of this tag would expect. If it is not in your game, leave it out.",
        ],
      ],
    ],
    quiz(
      "Your quiet puzzle game has one short chase. Is “Action” a good tag?",
      "No, because fans of action expect much more of it",
      ["Yes, it brings more visitors", "Yes, every game has some action"],
      "A tag is a promise.",
      1,
    ),
  ),
  task(
    [
      "A cover that works small",
      "Make the name and the idea of the game readable in the smallest picture.",
      "In lists, your picture is as small as a stamp. If nobody can read the name, nobody clicks on it.",
      "A cover with one large name and one clear thing.",
    ],
    [
      "cover.svg",
      ["Explorer", "pictures", "cover.svg"],
      "store/assets/standard",
      [
        look(
          "sizes.html",
          "Open sizes.html. It shows the cover in four sizes.",
          "In the last one, you see a dark box and nothing else.",
        ),
        [
          "Open cover.svg as text. Make the lamp and the moth large, and bring them together. The numbers are the place and the size.",
          at("pictures/cover.svg"),
        ],
        [
          "Write the name in two lines with thick white letters.",
          at("pictures/cover.svg"),
          piece("2-s1", "pictures/cover.svg", '<g fill="#ffffff"', "\n</svg>"),
        ],
        look(
          "sizes.html",
          "Save, and load the page again. Go two steps back from the screen.",
          "You can still read the name in the last picture.",
        ),
      ],
      "At a width of 100, the name can be read, and you know what the game is about.",
      [
        [
          "There is no space for the name.",
          "Take something away. One thing and one name are enough.",
        ],
        [
          "The letters disappear in front of the picture.",
          "Bright letters need a dark place, and dark letters a bright one.",
        ],
      ],
      "Each store asks for its own sizes, and they change. One large store wants about 920 × 430 for the picture at the top of the page, and allows only the name of the game as text. Another one likes 630 × 500. Look it up before you draw.",
    ],
    quiz(
      "What belongs on the cover?",
      "The name, and one thing from the game",
      [
        "The name, the price, and three quotes",
        "Everybody who can be met in the game",
      ],
      "At a small size, everything else is only noise.",
      2,
    ),
  ),
  task(
    [
      "Five pictures in a good order",
      "Choose pictures that explain the game without a word.",
      "Many people only look at the pictures. The first one is seen by all, and the last one by few.",
      "Five pictures from playing, and each one says something new.",
    ],
    [
      "pictures",
      ["Explorer", "store.js", "pictures"],
      "store/assets/standard",
      [
        look(
          "store.html",
          "Open store.html. The first picture is the menu, and two are the same.",
          "Three notes about the pictures.",
        ),
        [
          "Write one sentence for each picture: what does it show that the others do not? Begin with the moment that is played most often.",
          at("store.js"),
          part("2-s2", "store.js", "pictures: [", "],"),
        ],
        look(
          "store.html",
          "Save, and load the page again.",
          "The game now explains itself: reach the light, hurry, and try again.",
        ),
      ],
      "Cover the text with your hand. Somebody can still say what the game is about.",
      [
        [
          "All pictures look the same.",
          "Show another place, another danger, or another time of the game. If there is none, take fewer.",
        ],
        [
          "The pictures look better than the game.",
          "Take them out of the game, as players see it. Large stores ask for that, too.",
        ],
      ],
      "Make them in the size that players see, for example 1920 × 1080, with the numbers and buttons that belong to it.",
    ],
    quiz(
      "Which picture comes first?",
      "The moment that players see most of the time",
      ["The menu with all buttons", "The surprise at the end"],
      "It has to say in one look what you do in the game.",
      1,
    ),
  ),
  task(
    [
      "Choose a way to pay",
      "Compare four ways to earn money with the same questions.",
      "The way to pay changes the game itself. An ad in the middle of thirty seconds would destroy this one.",
      "A table that shows which way fits, and a reason in your own words.",
    ],
    [
      "pay.js",
      ["Explorer", "pay.js", "questions"],
      "store/pricing",
      [
        [
          "Open pay.js. The numbers say how well each way answers the five questions, from 0 to 3. Read them, and change what you see differently.",
          at("pay.js"),
        ],
        [
          "Give each question a weight. 3 is very important for you, and 0 does not matter.",
          at("pay.js"),
          part("3-s1", "pay.js", "const questions", "];"),
        ],
        look(
          "pay.html",
          "Save, and open pay.html. It multiplies each number with its weight, and adds them up.",
          "Pay once wins with 29, before pay what you want with 26.",
        ),
        [
          "Play with the weights. What must be important so that another way wins? Then write your reason as one sentence.",
          "Paper",
        ],
      ],
      "You can say why you did not take the second one.",
      [
        [
          "You change numbers until your favorite wins.",
          "Then you have already decided. That is fine, but write down the real reason.",
        ],
        [
          "Two ways are very close.",
          "Look only at the question that is most important for you.",
        ],
      ],
      "Many small games earn little or nothing. A game that is free, or made only for joy, is a good choice, too.",
    ],
    quiz(
      "A game is free and shows ads. What must be planned?",
      "Moments in which an ad does not disturb the playing",
      [
        "An ad after every jump",
        "Nothing, because the ads can be added on the last day",
      ],
      "The way to pay is a part of the design.",
      1,
    ),
  ),
  task(
    [
      "What is left of the price",
      "Calculate what remains after tax, returns and the part of the store.",
      "The price on the page is not what you get. Whoever knows that early does not plan with money that never comes.",
      "A table from the price to your part, and the number of copies that pay your costs.",
    ],
    [
      "price.js",
      ["Explorer", "price.js", "steps"],
      "store/pricing",
      [
        look(
          "price.html",
          "Open price.html. It believes that you keep everything.",
          "Nobody gets the whole price. What does the store keep?",
        ),
        [
          "Write the steps in price.js. The tax is already in the price, so it is divided. After that, a part comes back, and the store keeps its share.",
          at("price.js"),
          part("3-s2", "price.js", "function steps", "}"),
        ],
        look(
          "price.html",
          "Save, and load the page again.",
          "2.68 of 4.99 are left. 225 copies pay costs of 600.",
        ),
        [
          "Look at the bars below. With half the price, you need twice as many copies. Is that likely?",
          "The page",
        ],
      ],
      "Change one number of the game, and guess the result before you load the page.",
      [
        [
          "The rest is larger than the price.",
          "A part that somebody keeps is 1 - store, and not 1 + store.",
        ],
        [
          "NaN stands in the table.",
          "A name is written differently above and below.",
        ],
      ],
      "All numbers here are examples. The share of the store, taxes and payouts differ by store and country, and there can be taxes on your part, too. Ask somebody who knows them before you sell. If you are not an adult yet, your parents have to be part of it.",
    ],
    quiz(
      "A game costs 10. The tax in it is 25%. How much is left after the tax?",
      "8",
      ["7.50", "12.50"],
      "8 plus 25% of 8 is 10. So you divide by 1.25.",
      2,
    ),
  ),
  task(
    [
      "A shop that is fair",
      "Repair a shop in a game that uses unfair tricks.",
      "Some shops push people to pay without thinking, and many players are children. A fair shop earns trust, and in some countries tricks are not allowed.",
      "Four things with a clear price, and players who know what they get.",
    ],
    [
      "shop.js",
      ["Explorer", "shop.js", "shop"],
      "features/microtransactions",
      [
        look(
          "shop.html",
          "Open shop.html. Three of the four things use a trick.",
          "Four notes: about gems, luck, winning and a clock.",
        ),
        [
          "Turn the mystery box into a box with a list of what is inside, and a price in money.",
          at("shop.js"),
          part("4-s1", "shop.js", "Box of wings"),
        ],
        [
          "Golden wings may look different, but not make you faster. And the night of colors can be bought on every day.",
          at("shop.js"),
          part("4-s1", "shop.js", "Golden wings", "Night of colors"),
        ],
        look(
          "shop.html",
          "Save, and load the page again.",
          "Nothing found, and a question for you.",
        ),
      ],
      "Imagine somebody who never buys anything. They can still enjoy the whole game.",
      [
        [
          "You think nobody will buy anything now.",
          "People pay for things they like, and to thank you. Ask your testers what they would want.",
        ],
        [
          "You want to use coins of your own.",
          "Then show the price in money beside them, and let everybody buy exactly as many as they need.",
        ],
      ],
      "Rules for games with purchases and luck differ by country and by age. Your store has a list of what it allows.",
    ],
    quiz(
      "What is wrong with 80 gems, when gems are only sold in packs of 100?",
      "You cannot see the real price, and always have some left",
      ["Gems are not pretty", "80 is too cheap"],
      "It makes people buy more than they need.",
      2,
    ),
  ),
  task(
    [
      "What players must know",
      "Write down what is in the game, and where each part comes from.",
      "Stores ask what is in your game, to set an age for it. And one song without permission can take your game out of the store.",
      "Two lists without gaps, ready for the questions of a store.",
    ],
    [
      "tell.js",
      ["Explorer", "tell.js", "content"],
      "gettingstarted/contentsurvey",
      [
        look(
          "tell.html",
          "Open tell.html.",
          "Two questions have no answer, and two parts of the game have a problem.",
        ),
        [
          "Answer the open questions. Write only what is true today.",
          at("tell.js"),
          part("4-s2", "tell.js", "const content", "};"),
        ],
        [
          "NC in a licence means that it may not be used to earn money. So the music has to go. Nila records four notes of her own.",
          at("tell.js"),
          part("4-s2", "tell.js", '"Music"', '"Letters"'),
        ],
        look(
          "tell.html",
          "Save, and load the page again.",
          "Nothing found. Keep this list.",
        ),
      ],
      "For each picture, sound and font in your game, you can show where it comes from.",
      [
        [
          "“It was free on the internet.”",
          "Free to download does not mean free to use. Look for the licence, and keep a copy of it.",
        ],
        [
          "The game counts something about its players.",
          "Then say what, why and for how long. Best is to collect nothing.",
        ],
      ],
      "This is a checklist, and no legal advice. When something is unclear, ask somebody who knows the law of your country.",
    ],
    quiz(
      "A song has the licence CC BY. What do you have to do?",
      "Name who made it, in the way the licence says",
      ["Nothing, it is free", "Pay for each copy that you sell"],
      "BY means that you must name the author. NC would forbid earning money with it.",
      2,
    ),
  ),
  task(
    [
      "A test with five people",
      "Prepare a test, watch, and write down what happened.",
      "You know your game too well. Five people who have never seen it find most of what disturbs everybody.",
      "A page with one question, rules for yourself, and results in a table.",
    ],
    [
      "test.md",
      ["Explorer", "test.md", "Open Preview"],
      markdown,
      [
        [
          "Play the game in the folder game yourself first. Do you find two mistakes?",
          "Explorer ▸ game/index.html ▸ Open in Integrated Browser",
        ],
        [
          "Make test.md. Write one question that the test shall answer, whom you ask, and what you do while they play.",
          NEW,
          piece("5-s1", "test.md", "# Test", "\n## Results"),
        ],
        [
          "Open the preview. # makes a heading, - a list, and | a table.",
          PREVIEW,
        ],
        [
          "After the test, write one line for each person. Take letters instead of names. Then answer your question.",
          at("test.md"),
          piece("5-s1", "test.md", "## Results"),
        ],
      ],
      "The table says what people did, and the answer fits to your question.",
      [
        [
          "You explain the game while they play.",
          "Sit on your hands. Nobody will sit beside your players later.",
        ],
        [
          "Everybody says that it is great.",
          "Friends want to be kind. Believe what they do, more than what they say.",
        ],
      ],
      "The five people in this example are made up. Ask real ones for your game. With children, ask their parents first.",
    ],
    quiz(
      "A tester presses the wrong key for twenty seconds. What do you do?",
      "Write it down, and say nothing",
      ["Show the right key", "Stop the test"],
      "This is exactly what you wanted to find out.",
      1,
    ),
  ),
  task(
    [
      "What to repair first",
      "Sort mistakes by how much harm they do, and how many people see them.",
      "Before a release, there is never time for everything. A list with a clear rule decides better than your mood.",
      "A sorted list: two mistakes for now, and three for later.",
    ],
    [
      "bugs.js",
      ["Explorer", "bugs.js", "score"],
      web + "Web/JavaScript/Reference/Global_Objects/Array/toSorted",
      [
        look(
          "bugs.html",
          "Open bugs.html. All five have the same score, and everything is urgent.",
          "Two notes about the rules.",
        ),
        [
          "Write the score: harm counts twice, because one player who loses something is worse than three who see a small mistake.",
          at("bugs.js"),
          part("5-s2", "bugs.js", "function score", "}"),
        ],
        [
          "Say what must be repaired before the release: all that stops the game, and all with a high score.",
          at("bugs.js"),
          part("5-s2", "bugs.js", "function mustRepair", "}"),
        ],
        look(
          "bugs.html",
          "Save, and load the page again.",
          "Enter comes first with 9, and the moth that flies on alone has 8.",
        ),
      ],
      "You would choose the same two, if you only had one day.",
      [
        [
          "Your favorite mistake stands at the bottom.",
          "Trust the rule. Or change the rule, for all of them.",
        ],
        [
          "The list grows every day.",
          "That is good. A mistake on the list is better than one that nobody knows.",
        ],
      ],
    ],
    quiz(
      "Four people see a wrong letter. One person loses the saved game. What comes first?",
      "The saved game",
      ["The wrong letter", "Both on the same day"],
      "Harm counts more than how many people see it.",
      1,
    ),
  ),
  task(
    [
      "A version with a number",
      "Repair the two mistakes, show the version in the game, and write down what is new.",
      "“It does not work” helps nobody. With a number on the screen, you know which game somebody plays.",
      "Version 1.0.0, with its number in the corner and a list of changes.",
    ],
    [
      "CHANGELOG.md",
      ["Explorer", "game", "CHANGELOG.md"],
      "https://keepachangelog.com/en/1.1.0/",
      [
        [
          "Put the number into the first line of game.js after the note.",
          at("game/game.js"),
          part("6-s1", "game/game.js", "const version"),
        ],
        [
          "Repair both mistakes. Enter begins a new night, and all keys are let go when somebody changes the window.",
          at("game/game.js"),
          part("6-s1", "game/game.js", 'event.key === "Enter"', '"blur"'),
        ],
        [
          "Draw the number small in the corner.",
          at("game/game.js"),
          part("6-s1", "game/game.js", "13px sans-serif", "20px sans-serif"),
        ],
        [
          "Make CHANGELOG.md in the folder game. The newest version stands at the top, in words for players.",
          "Explorer ▸ game ▸ New File",
          whole("6-s1", "game/CHANGELOG.md"),
        ],
        look(
          "game/index.html",
          "Save, open the game, and let the night end. Press Enter.",
          "A new night begins, and Version 1.0.0 stands at the bottom.",
        ),
      ],
      "Somebody who has never seen your code understands each line of the list.",
      [
        [
          "The old number is still there.",
          "The browser remembers the old file. Load the page again.",
        ],
        [
          "The list says “various improvements”.",
          "Say what is better now. People look for their own problem.",
        ],
      ],
      "Many people read 1.4.2 like this: 1 for large changes, 4 for new things, and 2 for repairs.",
    ],
    quiz(
      "You repair one small mistake in version 1.2.0. What is the next number?",
      "1.2.1",
      ["2.0.0", "1.3.0"],
      "The last number is for repairs.",
      1,
    ),
  ),
  task(
    [
      "A package that everybody can open",
      "Write a short manual, and pack the game into one file.",
      "It works on your computer, because everything is there. The package has to work where nothing is.",
      "One ZIP file with the version in its name, tried in an empty folder.",
    ],
    [
      "Compress-Archive",
      ["Terminal", "Compress-Archive", "LanternMoth-1.0.0.zip"],
      "https://learn.microsoft.com/en-us/powershell/module/microsoft.powershell.archive/compress-archive",
      [
        [
          "Make README.md in the folder game: how to start it, how to play, and where to write.",
          "Explorer ▸ game ▸ New File",
          whole("6-s2", "game/README.md"),
        ],
        [
          "Open the terminal, and pack the folder. The version belongs into the name.",
          "Terminal ▸ New Terminal",
          {
            code: ["powershell", "Compress-Archive game LanternMoth-1.0.0.zip"],
          },
        ],
        [
          "Unpack it into a new folder, like somebody who has just got it.",
          "Terminal",
          {
            code: ["powershell", "Expand-Archive LanternMoth-1.0.0.zip try"],
          },
        ],
        look(
          "try/game/index.html",
          "Open the game from the new folder, and play one night.",
          "It works without your project.",
        ),
      ],
      "Send the file to one person with another computer. They can play without asking you.",
      [
        [
          "Something is missing in the new folder.",
          "The game looks for a file outside of its folder. Move it inside, and pack again.",
        ],
        [
          "The archive already exists.",
          "Never change a version that somebody has. Make a new number, and a new file.",
        ],
      ],
      "On macOS and Linux, the two commands are zip -r LanternMoth-1.0.0.zip game and unzip LanternMoth-1.0.0.zip -d try. Look into the package before you give it away: no passwords, no private notes, and no files that are not yours.",
    ],
    quiz(
      "Why do you try the package in a new folder?",
      "Only there you notice what is missing",
      ["It runs faster there", "The old folder must be deleted"],
      "In your project, the game finds everything, also what is not in the package.",
      2,
    ),
  ),
  task(
    [
      "A plan backwards",
      "Begin with the day of the release, and plan back to today.",
      "Many things need days in which you can only wait. Whoever plans forwards notices that too late.",
      "Eight tasks with dates, free days for a surprise, and time after the release.",
    ],
    [
      "plan.js",
      ["Explorer", "plan.js", "release"],
      "store/coming_soon",
      [
        look(
          "plan.html",
          "Open plan.html. This plan has ten days, and ends on a Saturday.",
          "Five notes.",
        ),
        [
          "Take a Tuesday or a Wednesday. If something is broken, people are there to repair it on the next day: you.",
          at("plan.js"),
          part("7-s1", "plan.js", "const release"),
        ],
        [
          "Write the tasks with their distance to the release. The store page comes early, and the review by the store needs its own days.",
          at("plan.js"),
          part("7-s1", "plan.js", "const tasks", "];"),
        ],
        look(
          "plan.html",
          "Save, and load the page again.",
          "The dates count back to February, and the plan has room.",
        ),
      ],
      "Move the release by one week. All dates move with it.",
      [
        [
          "All days are full.",
          "Then the first surprise moves the release. Take out a task, or begin earlier.",
        ],
        [
          "The page says Invalid Date.",
          "The date must be written as year-month-day, such as 2027-04-20.",
        ],
      ],
      "One large store wants your page to be up for at least two weeks before the release, and asks for about a week to look at it. Read the rules of your store before you tell anybody the date.",
    ],
    quiz(
      "Why does the plan have five free days?",
      "Because something always takes longer",
      ["Because the store is closed", "Because nobody works in April"],
      "They are the most useful days of the plan.",
      1,
    ),
  ),
  task(
    [
      "One page for people who write",
      "Put all facts and pictures on one page, and write one honest letter.",
      "Somebody who wants to show your game has ten minutes. If they have to look for a picture, they take another game.",
      "A press page, and a letter that was written for one person.",
    ],
    [
      "press.md",
      ["Explorer", "press.md", "Open Preview"],
      markdown,
      [
        [
          "Make press.md: one sentence, a picture, a table with the facts, and three things worth telling.",
          NEW,
          whole("7-s2", "press.md"),
        ],
        [
          "Open the preview. Is the most important thing at the top?",
          PREVIEW,
          { see: "A page with a picture and a table." },
        ],
        [
          "Make letter.md. Say why you write to exactly this person, what the game is, and what you offer. Do not send it now.",
          NEW,
          whole("7-s2", "letter.md"),
        ],
      ],
      "Take the name of the person out of the letter. If it still fits everybody, write it again.",
      [
        [
          "You want to write to two hundred people.",
          "Write to ten who like games such as yours. The others will not read it.",
        ],
        [
          "Nobody answers.",
          "That happens to everybody. Write once more after a week, and then leave it.",
        ],
      ],
      "Sam and the address are made up. If people get a free copy, they should say so when they show the game.",
    ],
    quiz(
      "What is a good beginning for the letter?",
      "Last week you showed three games that fit into a coffee break",
      ["Dear Sir or Madam", "My game is the best one of the year"],
      "It shows that you know what this person does.",
      1,
    ),
  ),
  task(
    [
      "Answer, and repair",
      "Answer three players, and bring out the first repair.",
      "The first days decide if people trust you. A calm answer and a small repair do more than an ad.",
      "Three friendly answers, and version 1.0.1.",
    ],
    [
      "answers.md",
      ["Explorer", "answers.md", "1.0.1"],
      "store/reviews",
      [
        [
          "Make answers.md. Thank people, say what you know, and ask for what you need. Do not argue about taste.",
          NEW,
          whole("8-s1", "answers.md"),
        ],
        [
          "Ravi is right: when the mouse leaves the game, the moth still wants to go there. Forget the goal then.",
          at("game/game.js"),
          part("8-s1", "game/game.js", '"pointerleave"'),
        ],
        [
          "Make the last text larger, because a tester could not read it. Then change the version to 1.0.1.",
          at("game/game.js"),
          part("8-s1", "game/game.js", "26px sans-serif", "The sun is up"),
        ],
        [
          "Write both into the list of changes.",
          at("game/CHANGELOG.md"),
          piece("8-s1", "game/CHANGELOG.md", "## 1.0.1", "\n## 1.0.0"),
        ],
        look(
          "game/index.html",
          "Save, and open the game. Lead the moth with the mouse, and leave the window.",
          "The moth stops, and Version 1.0.1 stands at the bottom.",
        ),
      ],
      "Each answer would be all right for you, if you were the player.",
      [
        [
          "A comment hurts.",
          "Wait one night. Look if there is something true in it, and leave out the rest.",
        ],
        [
          "You repair ten things at once.",
          "Then you will not know what broke the game. Take small steps.",
        ],
      ],
      "The players in this example are made up. Do not write reviews of your own game, and do not pay for them.",
    ],
    quiz(
      "Somebody writes only: It does not work. What do you answer?",
      "Which version do you have, and what do you see?",
      ["It works here", "Then buy a better computer"],
      "You need these two answers before you can help.",
      1,
    ),
  ),
  task(
    [
      "What the numbers say",
      "Turn numbers into percent, and decide what you try next.",
      "The number of visitors feels good, but it does not say if they liked what they saw. Percent makes days comparable.",
      "A table with percent, a chart, and one idea for the next two weeks.",
    ],
    [
      "numbers.js",
      ["Explorer", "numbers.js", "percent"],
      web + "Web/JavaScript/Reference/Global_Objects/Math/round",
      [
        look(
          "numbers.html",
          "Open numbers.html. 204 people bought the game. Is that many?",
          "The chart is there, but the percent are wrong.",
        ),
        [
          "Write percent: the part divided by the whole, with one digit after the point.",
          at("numbers.js"),
          part("8-s2", "numbers.js", "function percent", "}"),
        ],
        look(
          "numbers.html",
          "Save, and load the page again.",
          "3.1% of the visitors bought it, and 7.4% of them gave it back.",
        ),
        [
          "Compare two days. On day 9, a video brought 1,500 people, and 31 of them bought it. On day 12, there was a new first picture, and 12 of only 250 bought it. Which change would you do again?",
          "The page",
        ],
      ],
      "You can say one thing that you would change now, and how you will see if it helped.",
      [
        [
          "You look at the numbers every hour.",
          "Once a week is enough. Small numbers jump up and down by chance.",
        ],
        [
          "You changed three things at once.",
          "Then you cannot know which one helped. Change one, and wait.",
        ],
      ],
      "All numbers here are made up. Yours can be much smaller, and that says nothing about how good you are.",
    ],
    quiz(
      "Day A: 100 visitors and 5 buyers. Day B: 1,000 visitors and 20 buyers. On which day did the page work better?",
      "On day A, with 5%",
      ["On day B, with 20 buyers", "On both days the same"],
      "On day B, only 2 of 100 bought the game. Perhaps other people came.",
      2,
    ),
  ),
];

export default lessonsOf(course, tasks);
