// Tutorials: Building a Game Dev Portfolio. A small website for three games grows from an
// empty file. Shorthand is documented in common.mjs, and `second` is the other task of a
// lesson. Every step was done in Visual Studio Code and filmed (scripts/videos/vscode).
// The person and the games are made up. The videos show the same steps.
import { codeOf, lessonsOf, quiz, taskOf } from "./code-lessons.mjs";
import { projectsOf } from "./portfolio-site.mjs";

const pre = [
  "Visual Studio Code, on Windows, macOS or Linux",
  "Nothing else. The website opens from its folder, without a server and without an account",
];
const task = taskOf(pre, "https://developer.mozilla.org/en-US/docs/");
const { whole, part, piece } = codeOf(projectsOf(), {
  html: "html",
  css: "css",
  js: "javascript",
});
const home = "index.html";
const moth = "lantern-moth.html";
const css = "style.css";
const at = (file) => `Explorer ▸ ${file}`;
const NEW = "Explorer ▸ New File";
const look = (text, see, file = home) => [
  text,
  `Explorer ▸ ${file} ▸ Open in Integrated Browser`,
  { see },
];

const tasks = [
  task(
    [
      "A page with your name",
      "Write a page that says who you are and what you make, in one sentence.",
      "People who look for someone like you open many pages in a row. After a few seconds, they should know if yours fits.",
      "A plain page with your name and one honest sentence.",
    ],
    [
      "index.html",
      ["Explorer", "index.html", "h1"],
      "Learn_web_development/Core/Structuring_content/Basic_HTML_syntax",
      [
        [
          "Open an empty folder with the name Portfolio. Make the file index.html. This name is special: a website opens it first.",
          NEW,
        ],
        [
          "Write the page. Put your own name and sentence in it. h1 is the most important heading, p is a paragraph, and the description is for search engines.",
          at(home),
          whole("1-s1", home),
        ],
        look(
          "Save. Click index.html with the right mouse button, and choose Open in Integrated Browser.",
          "Your name, large, and your sentence below it.",
        ),
      ],
      "Somebody who does not know you can say what you make after reading it once.",
      [
        [
          "The browser shows the code, and not the page.",
          "The file is called index.html.txt or similar. Rename it.",
        ],
        [
          "Special letters look strange.",
          'The line with charset="UTF-8" is missing.',
        ],
      ],
      "Nila Reed and the three games of this course are made up. Replace them with yours, step by step.",
    ],
    quiz(
      "Which first sentence helps a visitor most?",
      "I make small, quiet games in Godot",
      ["Welcome to my website", "I am passionate about everything with games"],
      "It says what you make and with what. The others could stand on any page.",
      1,
    ),
  ),
  task(
    [
      "Choose three games",
      "Put your three best games on the page, each with one sentence and the facts.",
      "Visitors judge you by the weakest thing they see. Three small finished games say more than ten that nobody can play.",
      "A list with three games, and the facts that people ask for.",
    ],
    [
      "article",
      ["Explorer", "index.html", "article"],
      "Web/HTML/Reference/Elements/article",
      [
        [
          "First, write a list of all your games on paper. Keep those that can be played to the end. Of these, take three that show different skills, with the best one first.",
          "Paper",
        ],
        [
          "Replace the paragraph in main with this. Each article is one game, and class names a group for later.",
          at(home),
          piece("1-s2", home, "        <h2>", "    </main>"),
        ],
        [
          "Look at the last line of each game: with how many people, how long, and with which tool. Write it down honestly.",
          at(home),
          part("1-s2", home, 'class="facts"'),
        ],
        look(
          "Save, and open the page.",
          "Three games under one heading. It is still black and white.",
        ),
      ],
      "Each game has a name, one sentence about playing it, and one line of facts.",
      [
        [
          "You have only one finished game.",
          "Show one. Small games from courses and jams count, if you say what you did yourself.",
        ],
        [
          "The sentence is about the technology.",
          "Say first what the player does. The technology belongs into the facts.",
        ],
      ],
    ],
    quiz(
      "You have two good games and four half-finished ones. What do you show?",
      "The two good ones",
      [
        "All six, because more is better",
        "The four new ones, because they are the latest",
      ],
      "Unfinished games raise the question whether you can finish anything.",
      2,
    ),
  ),
  task(
    [
      "Colors and letters",
      "Give the page a calm look with five named colors.",
      "The look should help the games, and not fight against them. Few colors, large letters and room are enough.",
      "The same words, but now they are pleasant to read.",
    ],
    [
      "style.css",
      ["Explorer", "style.css", ":root"],
      "Web/CSS/Guides/Cascading_variables/Using_custom_properties",
      [
        [
          "Make the file style.css, and give your colors names. Take a look at your best game, and borrow from it.",
          NEW,
          piece("2-s1", css, ":root", "\nbody"),
        ],
        [
          "Add the look of the page. max-width keeps the lines short, and 1.6 leaves air between them.",
          at(css),
          piece("2-s1", css, "body {"),
        ],
        [
          "Connect both files. Write this line into the head of index.html.",
          at(home),
          part("2-s1", home, 'rel="stylesheet"'),
        ],
        look(
          "Save both, and open the page.",
          "Warm paper, dark letters, and gray facts.",
        ),
      ],
      "Change --accent or --paper in one place. The whole page follows.",
      [
        [
          "Nothing changes.",
          "The name in href and the name of the file must be the same, and both files must be saved.",
        ],
        [
          "The gray text is hard to read.",
          "Make it darker. Small text needs a contrast of at least 4.5 to 1. The integrated browser can show it.",
        ],
      ],
    ],
    quiz(
      "Why do the colors have names such as --accent?",
      "One change in one place changes the whole page",
      ["Browsers need names for colors", "It makes the page load faster"],
      "The names also remind you to use only a few.",
      1,
    ),
  ),
  task(
    [
      "Cards beside each other",
      "Give each game a picture, and put the three games next to each other.",
      "Games are something to look at. A picture of the game being played says more than its logo.",
      "Three cards with pictures, all with the same shape.",
    ],
    [
      "display: grid",
      ["Explorer", "style.css", ".games"],
      "Web/CSS/Guides/Grid_layout",
      [
        [
          "The project for this task has a folder with three pictures. For your own games, take a picture in the middle of playing, 16 wide and 9 high.",
          "Explorer ▸ pictures",
        ],
        [
          "Write an img at the start of each article.",
          at(home),
          part("2-s2", home, 'src="pictures/lantern-moth.svg"'),
        ],
        [
          "Add the grid at the end of style.css. 1fr 1fr 1fr means three equal parts.",
          at(css),
          piece("2-s2", css, ".games {", "\nimg,"),
        ],
        [
          "Let pictures be as wide as their card.",
          at(css),
          piece("2-s2", css, "img,"),
        ],
        look("Save both, and open the page.", "Three cards beside each other."),
      ],
      "All pictures have the same height, and nothing sticks out of a card.",
      [
        [
          "The cards are below each other.",
          "The class in the page and in style.css must be the same word: games.",
        ],
        [
          "A picture is missing.",
          "Compare the path letter by letter. On the internet, large and small letters are different.",
        ],
      ],
    ],
    quiz(
      "Which picture sells a game best?",
      "One from the middle of playing it",
      ["Its logo on a black background", "The settings menu"],
      "Visitors want to know what they would do in it.",
      2,
    ),
  ),
  task(
    [
      "A page for phones",
      "Make the page fit on every screen, from a phone to a wide monitor.",
      "Links are often opened on a phone, on the way to somewhere. If people have to zoom, they leave.",
      "One card in a row on a phone, and three on a computer, without a second page.",
    ],
    [
      "auto-fit",
      ["Explorer", "style.css", ".games"],
      "Web/CSS/Reference/Values/minmax",
      [
        [
          "Write this line into the head. Without it, a phone pretends to be a wide screen, and makes everything tiny.",
          at(home),
          part("3-s1", home, 'name="viewport"'),
        ],
        [
          "Change the columns. Now each card is at least 260 wide, and as many as fit stand in a row.",
          at(css),
          part("3-s1", css, "repeat(auto-fit"),
        ],
        [
          "Let the name shrink on small screens. clamp has a lower end, a wish and an upper end.",
          at(css),
          piece("3-s1", css, "h1 {\n    font-size: clamp"),
        ],
        look(
          "Save, open the page, and pull the edge of the browser to make it narrow.",
          "First three cards, then two, then one.",
        ),
      ],
      "At a width of 375, nothing has to be pushed to the side.",
      [
        [
          "The page can still be moved to the side.",
          "Something is wider than the screen. Look for a fixed width, such as width: 800px.",
        ],
        [
          "It works here, but not on the phone.",
          "The line with viewport is missing or has a typing mistake.",
        ],
      ],
    ],
    quiz(
      "What does minmax(260px, 1fr) say?",
      "At least 260 wide, and an equal share of the rest",
      ["Exactly 260 wide", "At most 260 cards"],
      "Together with auto-fit, the browser decides how many fit.",
      2,
    ),
  ),
  task(
    [
      "Pictures that load well",
      "Keep the page still while it loads, and give every picture words.",
      "A page that jumps while it loads looks broken. And some visitors hear your page, and do not see it.",
      "The page keeps its shape from the first moment, and makes sense without its pictures.",
    ],
    [
      "alt",
      ["Explorer", "index.html", "img"],
      "Web/HTML/Reference/Elements/img",
      [
        [
          "Add width and height to each picture. The browser then keeps the place free before the file is there.",
          at(home),
          part("3-s2", home, 'src="pictures/lantern-moth.svg"'),
        ],
        [
          "Write in alt what can be seen, as you would say it on the phone.",
          at(home),
          part("3-s2", home, 'src="pictures/tea-for-ghosts.svg"'),
        ],
        [
          'Add loading="lazy" to the pictures further down. They wait until somebody comes near them.',
          at(home),
          part("3-s2", home, 'src="pictures/tiny-rails.svg"'),
        ],
        look(
          "Save, and open the page.",
          "It looks the same, and that is right.",
        ),
      ],
      "Read only the headings and the alt texts aloud. You still understand what the games are.",
      [
        [
          "The alt text says picture of a game.",
          "Say which game, and what happens in it. The word picture is not needed.",
        ],
        [
          "The first picture appears late.",
          'It has loading="lazy", too. Only use it for those that cannot be seen at the start.',
        ],
      ],
      "Your photos and screenshots should be smaller than about 200 KB each. WebP and JPEG are much smaller than PNG.",
    ],
    quiz(
      "What is a good alt text?",
      "A white moth flies towards a glowing lantern at night",
      ["image1.png", "Picture"],
      "It says the same as the picture does to somebody who sees it.",
      1,
    ),
  ),
  task(
    [
      "A short film",
      "Replace the first picture with a few seconds of the game.",
      "Movement is what makes a game. Eight seconds without sound show more than a page of text.",
      "A film on the first card, which starts when the visitor wants it.",
    ],
    [
      "video",
      ["Explorer", "index.html", "video"],
      "Web/HTML/Reference/Elements/video",
      [
        [
          "The project has the film lantern-moth.mp4. For your own game, record 5 to 10 seconds in the middle of the action, without a menu and without your desktop.",
          "Explorer ▸ video",
        ],
        [
          "Write this in place of the first img. poster is the picture before it starts, and playsinline keeps it on the page on a phone.",
          at(home),
          part("4-s1", home, "<video"),
        ],
        look(
          "Save, open the page, and press Play on the first card.",
          "The moth flies from light to light, and begins again at the end.",
        ),
      ],
      "The card has the same size before and while the film plays.",
      [
        [
          "The film does not play.",
          "Load the page again first. If it stays gray, save the film as MP4 with H.264, which every browser knows.",
        ],
        [
          "The file is very large.",
          "Make it shorter, smaller, or both. 640 wide and 8 seconds are enough, and 2 MB is already a lot.",
        ],
      ],
      "Films that start by themselves disturb many people. If you want that, only do it without sound, and with a button to stop.",
    ],
    quiz(
      "What should the first second of the film show?",
      "The game being played",
      ["The logo of the engine", "The main menu"],
      "Many visitors never see second five.",
      1,
    ),
  ),
  task(
    [
      "Playable on the page",
      "Make a page for your best game, on which it can be played at once.",
      "Nobody likes to download a file from a stranger. A game on the page is one click away.",
      "A button that turns into the game.",
    ],
    [
      "iframe",
      ["Explorer", "page.js", "iframe"],
      "Web/HTML/Reference/Elements/iframe",
      [
        [
          "The project has the game in the folder play. Make the page lantern-moth.html for it.",
          NEW,
          whole("4-s2", moth),
        ],
        [
          "Make page.js. The game is only loaded after the click, so the page stays fast. focus gives it the keyboard.",
          NEW,
          whole("4-s2", "page.js"),
        ],
        [
          "Add the look of the button and its place to style.css.",
          at(css),
          piece("4-s2", css, ".play {"),
        ],
        [
          "In index.html, turn the name of the game into a link.",
          at(home),
          part("4-s2", home, 'href="lantern-moth.html"'),
        ],
        look(
          "Save all files. Open the new page, press the button, and play with the arrow keys.",
          "The game runs in the page.",
          moth,
        ),
      ],
      "From the first page to playing, it takes two clicks.",
      [
        [
          "The arrow keys move the page, and not the moth.",
          "The game does not have the focus. Click into it, and check the line with frame.focus().",
        ],
        [
          "Your game from an engine stays black.",
          "Web games of Godot and Unity need a real web server. Put them on a page for games such as itch.io, and link to it.",
        ],
      ],
    ],
    quiz(
      "Why does the game load only after a click?",
      "The page opens fast, also for people who only want to read",
      [
        "Browsers do not allow games on pages",
        "A game cannot run without a button",
      ],
      "It also gives the game the keyboard at the right moment.",
      2,
    ),
  ),
  task(
    [
      "The story of a game",
      "Write the facts, your question, what you did, and what came of it.",
      "A finished game shows that you can build. The story shows how you think, and that is what a team wants to know.",
      "A page that can be read in one minute.",
    ],
    [
      "Case study",
      ["Explorer", "lantern-moth.html", "h2"],
      "Web/HTML/Reference/Elements/Heading_Elements",
      [
        [
          "Below the title, add the facts: with whom, how long, with what and when.",
          at(moth),
          part("5-s1", moth, 'class="facts"'),
        ],
        [
          "Below the game, write the question that you wanted to answer. One or two sentences are enough.",
          at(moth),
          part("5-s1", moth, "The question", "Can a game"),
        ],
        [
          "Write what you did yourself. Three points, each with a reason.",
          at(moth),
          part("5-s1", moth, "What I did", "</ul>"),
        ],
        [
          "Write what came of it, and what you would do differently.",
          at(moth),
          part("5-s1", moth, "What came of it", "All six"),
        ],
        look("Save, and open the page.", "Game first, story below.", moth),
      ],
      "Read it aloud with a clock. It should not take longer than one minute.",
      [
        [
          "It sounds like an advertisement.",
          "Take out words such as amazing. Write what a tester did or said.",
        ],
        [
          "It lists every feature.",
          "Keep the three that were the hardest or the most important.",
        ],
      ],
    ],
    quiz(
      "Which sentence is the strongest?",
      "All six testers understood the second version without help",
      ["The controls are intuitive", "I worked very hard on this game"],
      "It can be checked. The others are only opinions about yourself.",
      1,
    ),
  ),
  task(
    [
      "Before and after",
      "Show one decision with two pictures and a slider.",
      "Everybody can say that they improve their games. A picture of the old version proves it.",
      "Visitors pull a slider, and see at once what the change was.",
    ],
    [
      "clip-path",
      ["Explorer", "lantern-moth.html", "compare"],
      "Web/CSS/Reference/Properties/clip-path",
      [
        [
          "Write the decision above “What came of it”: what was wrong, how you noticed it, and what you changed. The project has the old picture.",
          at(moth),
          part("5-s2", moth, "The decision", "Before and after"),
        ],
        [
          "Put both pictures on the same place. clip-path cuts the upper one off on the left.",
          at(css),
          piece("5-s2", css, ".compare {"),
        ],
        [
          "Add this to page.js. The slider writes its number into --cut.",
          at("page.js"),
          piece("5-s2", "page.js", "// The slider"),
        ],
        look(
          "Save all files, open the page, and pull the slider.",
          "The red enemies of the first version appear and disappear.",
          moth,
        ),
      ],
      "Click on the slider, and use the arrow keys. It works without a mouse, too.",
      [
        [
          "Both pictures are below each other.",
          "The class compare is missing around them, or style.css is not saved.",
        ],
        [
          "You have no old pictures.",
          "Take one at the end of every week from now on. Old versions in Git help, too.",
        ],
      ],
    ],
    quiz(
      "What makes a decision interesting to read?",
      "What was wrong, how you noticed it, and what you changed",
      [
        "That it was right from the start",
        "A list of all programs that you used",
      ],
      "People want to see how you find a problem, because you will find theirs.",
      2,
    ),
  ),
  task(
    [
      "Who did what",
      "Say what was your part, and name everybody and everything else.",
      "In a team, nobody can see what was yours. If something is unclear, people think the worst.",
      "A short list that answers each question about your part.",
    ],
    [
      "Credits",
      ["Explorer", "lantern-moth.html", "Who did what"],
      "Web/HTML/Reference/Elements/ul",
      [
        [
          "Write down who made the code, the pictures, the sounds and the levels. For material from others, write the author, the source and the licence.",
          "Paper",
        ],
        [
          "Add the list at the end of the story.",
          at(moth),
          part("6-s1", moth, "Who did what", "</ul>"),
        ],
        look(
          "Save, and open the page.",
          "Four short answers at the end.",
          moth,
        ),
      ],
      "Ask the people from your team if they agree with the list, and if they want to be named.",
      [
        [
          "You do not know where a sound came from.",
          "Replace it. Without a licence, you may not show it.",
        ],
        [
          "Your part sounds small.",
          "Say it exactly: all enemies and the save system is better than programming.",
        ],
      ],
      "Work for a company often may not be shown. Ask first, also for pictures.",
    ],
    quiz(
      "You made a game with two friends. What do you write?",
      "Team of three, and I wrote the code of the enemies",
      ["My game", "We made everything together"],
      "The first one is honest, and it tells more about you.",
      1,
    ),
  ),
  task(
    [
      "Contact, on one page",
      "Add a way to reach you, and a page about you that can be printed.",
      "Somebody likes your games. Now it must take one click to write to you, and one page to show you to a colleague.",
      "A button at the end of the page, and a short page about you.",
    ],
    [
      "mailto",
      ["Explorer", "about.html", "mailto"],
      "Web/CSS/Guides/Media_queries/Printing",
      [
        [
          "Add a footer to index.html. Say what you are looking for. mailto opens the mail program.",
          at(home),
          part("6-s2", home, "<footer>", "</footer>"),
        ],
        [
          "Make about.html. Write what you can do with proof, and what you have done, newest first.",
          NEW,
          whole("6-s2", "about.html"),
        ],
        [
          "Add rules for printing to style.css. On paper, nobody needs buttons.",
          at(css),
          piece("6-s2", css, "@media print"),
        ],
        look(
          "Save all files, and open the new page.",
          "Everything about Nila on one page.",
          "about.html",
        ),
      ],
      "Every line under “What I can do” names something that a visitor can see.",
      [
        [
          "You get a lot of unwanted mail.",
          "Use a second address only for this page.",
        ],
        [
          "The page has your home address or your birthday.",
          "Take them out. Nobody needs them to write to you, and you cannot take them back from the internet.",
        ],
      ],
    ],
    quiz(
      "What does not belong on a public page?",
      "Your home address and your date of birth",
      ["The name of your tools", "What kind of work you are looking for"],
      "Share as little about your private life as possible.",
      1,
    ),
  ),
  task(
    [
      "Without a mouse",
      "Make sure that the page can be used with the keyboard alone.",
      "Some people cannot use a mouse, and many just do not want to. Studios look at this, because their games need it, too.",
      "The Tab key goes through the page in a good order, and you always see where you are.",
    ],
    [
      ":focus-visible",
      ["Explorer", "style.css", ":focus-visible"],
      "Web/CSS/Reference/Selectors/:focus-visible",
      [
        [
          "Add a clear frame for the thing that has the focus.",
          at(css),
          piece("7-s1", css, ":focus-visible", "\n.skip {"),
        ],
        [
          "Write this as the first line in the body of index.html, and give main the id main. It jumps over the start of the page.",
          at(home),
          part("7-s1", home, 'class="skip"'),
        ],
        [
          "Hide this link until the Tab key reaches it.",
          at(css),
          piece("7-s1", css, ".skip {"),
        ],
        look(
          "Save, open the page, and press Tab a few times.",
          "The hidden link appears first, and then a frame goes from link to link.",
        ),
      ],
      "Put the mouse away. Open the game, play it, and come back.",
      [
        [
          "You cannot see the frame.",
          "Somewhere it says outline: none. Take that out.",
        ],
        [
          "Tab does not stop at a button.",
          "It is a div that looks like a button. Use a real button or a link.",
        ],
      ],
    ],
    quiz(
      "What does the link “Skip to the games” do?",
      "It lets people with a keyboard jump over the start of the page",
      ["It starts the first game", "It hides the games on phones"],
      "It can only be seen when the Tab key reaches it.",
      1,
    ),
  ),
  task(
    [
      "Day, night and calm",
      "Follow two wishes that visitors have already told their computer.",
      "Many people use dark colors in the evening, and some get dizzy from movement. Their system knows it, and your page can ask.",
      "Dark colors in a dark system, and movement only for those who like it.",
    ],
    [
      "prefers-color-scheme",
      ["Explorer", "style.css", "prefers-color-scheme"],
      "Web/CSS/Reference/At-rules/@media/prefers-color-scheme",
      [
        [
          "Add the dark colors. Because all colors have names, five lines are enough for the whole page.",
          at(css),
          piece(
            "7-s2",
            css,
            "@media (prefers-color-scheme",
            "\n@media (prefers-reduced-motion",
          ),
        ],
        [
          "Let the cards rise a little under the mouse, but only when nobody has asked for less movement.",
          at(css),
          piece("7-s2", css, "@media (prefers-reduced-motion"),
        ],
        look(
          "Save, and open the page. Then change your system to dark colors.",
          "The page follows at once.",
        ),
      ],
      "All texts are easy to read in both looks, also the gray ones and the button.",
      [
        [
          "White letters on a white card.",
          "One color is written directly somewhere, and not with its name. Look for a # outside of :root.",
        ],
        [
          "It stays bright.",
          "The rules must stand below the first :root. Later rules win.",
        ],
      ],
    ],
    quiz(
      "Why does the dark look need only five lines?",
      "All other rules use the names of the colors",
      [
        "Browsers turn all colors around by themselves",
        "Dark pages have fewer elements",
      ],
      "That was the reason to give them names at the start.",
      1,
    ),
  ),
  task(
    [
      "A page that checks itself",
      "Write a small check that finds dead links and pictures without words.",
      "One dead link on a page about careful work is embarrassing. You click through it once, and a script does it each time.",
      "A list of mistakes at the top of the page, and then no mistakes.",
    ],
    [
      "check.js",
      ["Explorer", "check.js", "checkPage"],
      "Web/API/Document/querySelectorAll",
      [
        [
          "Make check.js. It looks for the most common mistakes, and opens each linked page once in a hidden frame.",
          NEW,
          whole("8-s1", "check.js"),
        ],
        [
          "Give its list a frame in style.css.",
          at(css),
          piece("8-s1", css, ".check {"),
        ],
        [
          "Load it at the end of all three pages. Visitors notice nothing of it.",
          at(home),
          part("8-s1", home, 'src="check.js"'),
        ],
        look(
          "Save all files. Open the page, and write ?check at the end of its address.",
          "Two mistakes: a picture without words, and a page that is missing.",
        ),
        [
          "Repair both in index.html: write the alt text for the train, and correct the name in the link.",
          at(home),
          part("8-s1", home, 'href="about.html"'),
        ],
        look(
          "Save, and load the page again with ?check.",
          "Nothing found. Now ask a person.",
        ),
      ],
      "Check the other two pages in the same way.",
      [
        [
          "No list appears.",
          "The address must end with ?check, and the page must load check.js.",
        ],
        [
          "Links to other websites are not checked.",
          "That is right. Browsers do not allow it from here, so click on those yourself.",
        ],
      ],
    ],
    quiz(
      "The check finds nothing. Is the page good now?",
      "It has none of these mistakes. Only a person can say if it is good",
      ["Yes, it is perfect", "No, a check always finds something"],
      "A script can count, but it cannot tell if your sentence is clear.",
      2,
    ),
  ),
  task(
    [
      "Ten seconds with a stranger",
      "Let somebody look at your page for ten seconds, and repair what they missed.",
      "You know where everything is, and nobody else does. Ten seconds with one person show more than another week alone.",
      "A button at the top that leads to your best game, and a folder that is ready to show.",
    ],
    [
      "Ten-second test",
      ["Explorer", "index.html", "button"],
      "Learn_web_development/Getting_started/Your_first_website/Publishing_your_website",
      [
        [
          "Show the page to somebody for ten seconds. Then close it, and ask: Who is it? What do they make? What would you click? Write the answers down, and explain nothing.",
          "A person",
        ],
        [
          "In our example, people knew the name, but not that a game can be played. So put that at the top.",
          at(home),
          part("8-s2", home, "Play a game now"),
        ],
        look(
          "Save, open the page, and press the new button.",
          "The page of the game opens. It is one click to the game now.",
        ),
        [
          "Repeat the test with another person. When the answers are right, pack the folder as a ZIP. It has everything that a host for websites needs.",
          "File manager ▸ Portfolio",
        ],
      ],
      "Two of two people can say who you are, what you make, and where they can play.",
      [
        [
          "The person wants to be kind.",
          "Do not ask if they like it. Ask what they remember.",
        ],
        [
          "Everybody clicks on something else.",
          "Then make that better, or move it. Do not argue with visitors.",
        ],
      ],
      "To show it to the world, you need a host for websites. Read what it costs, what it does with your data, and who may be a member. If you are not an adult yet, ask your parents first.",
    ],
    quiz(
      "What do you ask after the ten seconds?",
      "What do you remember, and what would you click?",
      ["Do you like it?", "Is the code good?"],
      "Kind answers do not help you. What people remember does.",
      1,
    ),
  ),
];

export default lessonsOf("building-a-game-dev-portfolio", tasks);
