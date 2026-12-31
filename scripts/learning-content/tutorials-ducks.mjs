// Tutorials: Multiplayer Basics. Two players and a server live in one page and share only
// messages, so everything that a network does can be seen. In Visual Studio Code and its
// own browser; the ways of thinking fit every engine. Shorthand is documented in
// common.mjs, and `second` is the other task of a lesson. Every step was done and filmed.
import { codeOf, lessonsOf, quiz, taskOf } from "./code-lessons.mjs";
import { course, projects } from "./ducks.mjs";

const pre = [
  "Visual Studio Code, on Windows, macOS or Linux",
  "You know functions, objects and lists",
];
const M = "https://developer.mozilla.org/en-US/docs/";
const task = taskOf(pre, M);
const { whole, part, piece } = codeOf(projects, {
  js: "javascript",
  html: "html",
});
const at = (file) => `Explorer ▸ ${file}`;
const open = (text, see, file = "index.html") => [
  text,
  `Explorer ▸ ${file} ▸ Open in Integrated Browser`,
  { see },
];
const again = (text, see) => [text, "Browser tab ▸ Reload", { see }];
const SERVER =
  "Learn_web_development/Extensions/Server-side/First_steps/Client-Server_overview";
const SOCKET = "Web/API/WebSockets_API";
const OBJECT = "Web/JavaScript/Reference/Global_Objects/";
const DATA = "Web/API/WebRTC_API/Using_data_channels";

const tasks = [
  task(
    [
      "Say hello to the server",
      "Let each player send a first message, and let the server answer with a duck.",
      "Two programs share nothing by themselves. Everything that one knows about the other came in a message.",
      "Two players and a server that knows both ducks.",
    ],
    [
      "send and listen",
      ["Explorer", "client.js", "makeClient"],
      SERVER,
      [
        open(
          "Open the project. Click index.html with the right mouse button, and choose Open in Integrated Browser. Click into the page, and use the arrow keys.",
          "Player A swims alone, and so does your player B. The server in the middle is empty.",
        ),
        [
          "Look at net.js. send turns a message into text, and listen is called when a text arrives. This is the only way between the three.",
          at("net.js"),
        ],
        [
          "In client.js, do not make a duck any more. Say hello instead.",
          at("client.js"),
          part("1-s1", "client.js", "const me =", "send("),
        ],
        [
          "In me.step, wait until there is a duck. Below, take the duck out of the answer.",
          at("client.js"),
          piece("1-s1", "client.js", "  me.step", "  return me"),
        ],
        [
          "In server.js, answer a hello. The server chooses the place.",
          at("server.js"),
          piece("1-s1", "server.js", "listen(", "function serverStep"),
        ],
        again(
          "Save both files, and load the page again.",
          "The server shows two ducks. But they do not move there.",
        ),
      ],
      "Take the send line out of client.js for a moment. Nobody gets a duck. Put it back.",
      [
        [
          "The players stay empty.",
          "Is the type of the message written the same on both sides? A computer sees hello and Hello as two words.",
        ],
        [
          "Cannot read properties of undefined.",
          "The first steps come before the answer. The line with return is missing.",
        ],
      ],
      "In a real game, each part runs on another computer, and the texts travel through the internet. Here, all three live in one page, so that you see everything. The code thinks the same way.",
    ],
    quiz(
      "Player A changes a variable in the own program. What does player B know about it?",
      "Nothing, until a message arrives",
      ["The new value, at once", "The new value, one picture later"],
      "Programs on two computers have no common memory.",
      1,
    ),
  ),
  task(
    [
      "Everybody sees everybody",
      "Send your own place to the server, and let the server tell it to all others.",
      "The server is the only one who knows both players. So it has to spread the news.",
      "Three ponds with two ducks each, that all move.",
    ],
    [
      "world",
      ["Explorer", "server.js", "serverStep"],
      SOCKET,
      [
        [
          "In client.js, send your own place at the end of each step.",
          at("client.js"),
          part("1-s2", "client.js", "if (keys.x)", 'type: "place"'),
        ],
        [
          "In server.js, remember the place that a player sends.",
          at("server.js"),
          part("1-s2", "server.js", 'message.type === "place"'),
        ],
        [
          "Let serverStep send all ducks to everybody.",
          at("server.js"),
          piece("1-s2", "server.js", "// Everybody gets", ""),
        ],
        [
          "In client.js, take over the other ducks. Your own one is already right.",
          at("client.js"),
          piece("1-s2", "client.js", "  listen(name", "  return me"),
        ],
        again(
          "Save, load the page again, and use the arrow keys.",
          "Your duck swims in all three ponds. The dots above are the messages.",
        ),
        [
          "Now press Player B cheats.",
          "Browser tab ▸ Player B cheats",
          {
            see: "The duck is suddenly somewhere else, and everybody believes it.",
          },
        ],
      ],
      "Yellow dots go to the server, and green ones to the players. How many green ones are there for one step?",
      [
        [
          "My own duck trembles.",
          "You also take over your own duck from the news. The line with who !== name prevents this.",
        ],
        [
          "Only one of the players sees both.",
          "The server must send to every name, and not only to the one who just wrote.",
        ],
      ],
      "The way over the server looks longer than a direct one. But each player only needs one connection, and there is one place that can look after the rules.",
    ],
    quiz(
      "Four players and a server. How many connections does each player need?",
      "One, to the server",
      ["Three, one to each other player", "Four"],
      "The server passes everything on.",
      3,
    ),
  ),
  task(
    [
      "Send keys, not places",
      "Turn the game around: players only send their keys, and the server moves the ducks.",
      "Whoever may send a place can be anywhere. Whoever only sends keys has to swim like all others.",
      "The same game, but the button Player B cheats has no effect that lasts.",
    ],
    [
      "authority",
      ["Explorer", "server.js", "move"],
      SERVER,
      [
        open(
          "Open the page, and press Player B cheats.",
          "The server believes that the duck is on the right side.",
        ),
        [
          "In client.js, take the movement out of me.step. Only the keys are sent.",
          at("client.js"),
          part("2-s1", "client.js", "me.step", "};"),
        ],
        [
          "Take over the whole world from the server, with your own duck.",
          at("client.js"),
          part("2-s1", "client.js", "listen(name", "});"),
        ],
        [
          "In server.js, remember the keys of each player and the speed.",
          at("server.js"),
          part("2-s1", "server.js", "const server", "const SPEED"),
        ],
        [
          "Instead of the place, the server now takes the keys. It does not need the answer with the duck any more.",
          at("server.js"),
          piece("2-s1", "server.js", "listen(", "function move"),
        ],
        [
          "Add move, and use it in serverStep. The duck also stays inside of the pond now.",
          at("server.js"),
          piece("2-s1", "server.js", "function move", ""),
        ],
        again(
          "Save, load the page again, swim, and press Player B cheats.",
          "Swimming works as before. The trick is gone at once.",
        ),
      ],
      "In client.js, look for the word SPEED. It is not there any more: a player cannot change the speed.",
      [
        [
          "The ducks do not move.",
          "The server must call move in each step, also when no new keys have arrived.",
        ],
        [
          "SPEED has already been declared.",
          "All files share their names in this page. Take the line out of client.js.",
        ],
      ],
      "The one who decides has the authority. In Unity, Unreal and Godot, you choose it for every object.",
    ],
    quiz(
      "Which message should a player send when the player wants to open a chest?",
      "“I want to open chest 7”",
      ["“I have 100 more coins”", "“Chest 7 is open, and I have the sword”"],
      "A wish can be checked. The server looks whether the player stands near it, and what is inside.",
      2,
    ),
  ),
  task(
    [
      "Never believe a message",
      "Let the server check everything that arrives, and look for itself who gets the crumbs.",
      "A player can change the own program as they like. So a message can say anything, also lies.",
      "Crumbs that only count when a duck is really there.",
    ],
    [
      "allowed",
      ["Explorer", "server.js", "allowed"],
      OBJECT + "Math/sign",
      [
        open(
          "Open the page. There are crumbs now, and each one is a point. Look at the points below the server, and press Player B cheats.",
          "Six points at once, and the duck shoots to the side.",
        ),
        [
          "Look at cheat.js. It says six times that it ate a crumb, and it sends the key 60 instead of 1.",
          at("cheat.js"),
        ],
        [
          "In server.js, only let the values -1, 0 and 1 through. Math.sign does this, and || 0 also catches words.",
          at("server.js"),
          piece("2-s2", "server.js", "// A key can only", "function move"),
        ],
        [
          "Use allowed for the keys, and delete the line with ate below it.",
          at("server.js"),
          part("2-s2", "server.js", 'message.type === "keys"'),
        ],
        [
          "In serverStep, let the server look for crumbs itself.",
          at("server.js"),
          part("2-s2", "server.js", "// The server looks", "  }"),
        ],
        [
          "In client.js, take out the part that sends ate. me.step only has one line again.",
          at("client.js"),
          part("2-s2", "client.js", "me.step", "};"),
        ],
        again(
          "Save, load the page again, and press Player B cheats several times. Then swim to a crumb.",
          "The trick brings nothing. A real crumb still counts.",
        ),
      ],
      "Write a new trick into cheat.js, for example the key “fast”. Does the server stay calm?",
      [
        [
          "The duck disappears after a trick.",
          "Its place is NaN, which means not a number. The || 0 is missing.",
        ],
        [
          "Points are counted twice.",
          "The old line with ate is still in server.js.",
        ],
      ],
      "The server should also never send secrets. When a hidden enemy is in the news, a changed program can show it.",
    ],
    quiz(
      "A message says: buy item 3 for 0 coins. What does a good server do?",
      "It looks up the price of item 3 in its own list",
      ["It takes 0 coins", "It asks the player whether this is true"],
      "Everything that the server knows itself does not belong in a message.",
      1,
    ),
  ),
  task(
    [
      "Measure the ping",
      "Send the time to the server and back, and show how long the way takes.",
      "Until now, messages arrived at once. In the internet, they need between 10 and 300 milliseconds, there and back.",
      "The ping below each player.",
    ],
    [
      "ping",
      ["Explorer", "client.js", "ping"],
      SOCKET,
      [
        open(
          "Open the page. Press Delay two times, until it says 250 ms. Hold an arrow key.",
          "Your duck starts half a second later. The dots above are on their way for a long time.",
        ),
        [
          "In client.js, remember when you asked for the last time.",
          at("client.js"),
          part("3-s1", "client.js", "let asked"),
        ],
        [
          "Twice in a second, send a ping with the time of now.",
          at("client.js"),
          part("3-s1", "client.js", "if (now - asked", "    }"),
        ],
        [
          "In server.js, send the same time back.",
          at("server.js"),
          part("3-s1", "server.js", 'message.type === "ping"', "pong"),
        ],
        [
          "In client.js, the ping is the time of now minus the time in the message.",
          at("client.js"),
          part("3-s1", "client.js", 'message.type === "pong"', "me.text"),
        ],
        again(
          "Save, and load the page again. Try all three delays.",
          "With 250 ms, the ping is about 500 ms, and it changes a little.",
        ),
      ],
      "Why is the ping not 0 when the delay is 0? Each program only looks at its messages once in a step.",
      [
        [
          "The ping is NaN.",
          "The server has to send back message.time, and not only the word pong.",
        ],
        [
          "The ping grows and grows.",
          "asked must be set to now when you send.",
        ],
      ],
      "The two clocks never have to be equal, because only one clock is used: the player's own. The ping changes from message to message. This is called jitter.",
    ],
    quiz(
      "The ping is 80 ms. How old is the news from the server when you see it?",
      "About 40 ms",
      ["80 ms", "160 ms"],
      "The ping counts there and back, and the news only takes one way.",
      2,
    ),
  ),
  task(
    [
      "Lost and too late",
      "Give each message of the world a number, and leave out old ones.",
      "Messages can overtake each other, or get lost. Then an old place arrives after a new one, and the duck jumps back.",
      "Ducks that never swim backwards by mistake.",
    ],
    [
      "number",
      ["Explorer", "client.js", "newest"],
      DATA,
      [
        open(
          "Open the page, and set the delay to 250 ms. Look closely at the duck A.",
          "It trembles. Not all dots are equally fast, and some overtake others.",
        ),
        [
          "In server.js, give the server a number that counts its steps.",
          at("server.js"),
          part("3-s2", "server.js", "const server", "};"),
        ],
        [
          "Let it grow at the beginning of serverStep.",
          at("server.js"),
          part("3-s2", "server.js", "function serverStep", "server.number"),
        ],
        [
          "Send it with the world.",
          at("server.js"),
          part("3-s2", "server.js", 'type: "world"'),
        ],
        [
          "In client.js, remember the newest number, and only take over news that is newer.",
          at("client.js"),
          part("3-s2", "client.js", 'message.type === "world"', "    }"),
        ],
        [
          "Above, make the variable newest.",
          at("client.js"),
          part("3-s2", "client.js", "let newest"),
        ],
        again(
          "Save, load the page again, and set 250 ms.",
          "The duck does not tremble any more.",
        ),
        [
          "Press Lost, too. One of five messages disappears now.",
          "Browser tab ▸ Lost: 20%",
          { see: "Red dots end on the way. The duck hardly cares." },
        ],
      ],
      "Why does a lost place do no harm here? Because the next one comes a sixtieth of a second later.",
      [
        [
          "Nothing moves any more.",
          "The number has to be in the message, and newest must begin with 0.",
        ],
        [
          "It still trembles.",
          "newest must be set to message.number inside of the bracket.",
        ],
      ],
      "In the internet, UDP works like this: fast, but without a promise. TCP repeats lost messages and keeps the order. For this, all others have to wait.",
    ],
    quiz(
      "News number 41 arrives after number 43. What does the player do with it?",
      "Throws it away",
      ["Shows it, because it is new to the player", "Asks the server for 42"],
      "It says how the world was before 43.",
      3,
    ),
  ),
  task(
    [
      "Send less",
      "Send the world ten times in a second instead of sixty, and without long numbers.",
      "Each message costs money and time. With 2 players, nobody notices it. With 50, the line is full.",
      "A hundred messages fewer in a second, and only a sixth of the letters.",
    ],
    [
      "rounded",
      ["Explorer", "server.js", "serverStep"],
      OBJECT + "JSON/stringify",
      [
        open(
          "Open the page, and write down both numbers below the ponds.",
          "More than 240 messages in a second.",
        ),
        [
          "In server.js, stop in serverStep when the number cannot be divided by six. The rules still run in each step.",
          at("server.js"),
          part("4-s1", "server.js", "// Ten times", "const news"),
        ],
        [
          "Add rounded. It turns all numbers into whole ones.",
          at("server.js"),
          piece("4-s1", "server.js", "// Nobody sees", "function eat"),
        ],
        again(
          "Save, and load the page again. Wait two seconds.",
          "A sixth of the letters. But now the ducks move in small jumps.",
        ),
      ],
      "Calculate: how many letters are that for 50 players, when each one gets the news about all 50?",
      [
        [
          "The ducks are slower now.",
          "The return stands too far up. The movement must come before it.",
        ],
        [
          "The points stand still.",
          "The line with server.text also belongs before the return.",
        ],
      ],
      "Real games go further: they send bits instead of letters, only what has changed, and only what is near the player. The jumps go away in one of the next tasks.",
    ],
    quiz(
      "Twice as many players, and each one gets news about all. How much does the server send now?",
      "About four times as much",
      ["Twice as much", "The same"],
      "Twice as many receivers, and each message is twice as long.",
      2,
    ),
  ),
  task(
    [
      "What must arrive",
      "Send an important message again until there is an answer, and count it only once.",
      "A lost place is replaced by the next one. But a quack comes only once. When it gets lost, it never happened.",
      "Every quack counts exactly once, even when one of five messages is lost.",
    ],
    [
      "got",
      ["Explorer", "client.js", "open"],
      DATA,
      [
        open(
          "Open the page, and press Lost. Click into the pond, and press Space ten times, slowly.",
          "The duck counts its quacks, and some are missing.",
        ),
        [
          "In client.js, make a list of everything that has no answer yet.",
          at("client.js"),
          part("4-s2", "client.js", "let open", "let last"),
        ],
        [
          "In me.step, put a quack with its own number into the list. Everything in the list is sent five times in a second.",
          at("client.js"),
          part("4-s2", "client.js", "if (pressed", "for (const message"),
        ],
        [
          "When the answer arrives, take it out of the list.",
          at("client.js"),
          part("4-s2", "client.js", 'message.type === "got"', "open ="),
        ],
        [
          "In server.js, add isNew. It answers each time, but only says yes the first time.",
          at("server.js"),
          piece("4-s2", "server.js", "// Every important", "function quack"),
        ],
        [
          "Ask isNew before the quack, and give the server the list known.",
          at("server.js"),
          part("4-s2", "server.js", 'message.type === "quack"'),
        ],
        again(
          "Save, load the page again, press Lost, and press Space ten times.",
          "Quack 10. Not one is missing, and none is counted twice.",
        ),
      ],
      "Take known.add(id) out, and set the delay to 250 ms. One press counts several times, because the answer comes too late. Put it back.",
      [
        [
          "Cannot read properties of undefined (reading 'B').",
          "The list known is missing in the object server.",
        ],
        [
          "It counts on without an end.",
          "The answer got needs the same id, and open has to be filtered with it.",
        ],
      ],
      "Most network tools offer both ways: reliable and unreliable. Now you know what is inside of the first one.",
    ],
    quiz(
      "Which of these should be sent again when it gets lost?",
      "“The door was opened”",
      [
        "The place of a running player",
        "The direction in which a player looks",
      ],
      "It happens only once. The other two come again in a moment anyway.",
      1,
    ),
  ),
  task(
    [
      "Glide between the messages",
      "Show the other ducks a little late, and fill the time between two messages.",
      "Ten places in a second look like ten jumps. Two known places can be joined by a line.",
      "Smooth ducks with only ten messages in a second.",
    ],
    [
      "between",
      ["Explorer", "client.js", "between"],
      OBJECT + "Array/findIndex",
      [
        open(
          "Open the page, and look at duck A.",
          "It moves in small jumps, ten in a second.",
        ),
        [
          "In client.js, add between at the top. It looks for the two messages before and after a time, and calculates the place in the middle.",
          at("client.js"),
          piece("5-s1", "client.js", "const LATE", "function makeClient"),
        ],
        [
          "Give each player a list with old places, and an own time.",
          at("client.js"),
          part("5-s1", "client.js", "const past", "let time"),
        ],
        [
          "When news arrives, put it into the list. The time of the picture begins 250 milliseconds earlier.",
          at("client.js"),
          part("5-s1", "client.js", 'message.type === "world"', "    }"),
        ],
        [
          "In me.step, let the time go on, and show the ducks of this time.",
          at("client.js"),
          part("5-s1", "client.js", "me.step", "    }"),
        ],
        again(
          "Save, and load the page again.",
          "All ducks glide. They are only a little behind the server.",
        ),
      ],
      "Set the delay to 250 ms and the loss to 20%. Then change LATE to 50, and to 400. Which one is the best for a slow network?",
      [
        [
          "past.at(...) is undefined.",
          "time may only be set after something was put into the list.",
        ],
        [
          "It still jumps sometimes.",
          "Several messages in a row were lost. A larger LATE helps, but then you see the others later.",
        ],
      ],
      "This is called an interpolation buffer. It is always a trade: a calm picture for a little time.",
    ],
    quiz(
      "The server sends ten times in a second. Why is a LATE of 50 ms too short?",
      "The next message is often not there yet",
      ["The ducks would swim too fast", "The server would have to send more"],
      "There are 100 ms between two messages. You can only draw a line when you know both ends.",
      2,
    ),
  ),
  task(
    [
      "Your own duck does not wait",
      "Move the own duck at once, with the same rules as the server.",
      "With a slow network, half a second passes between the key and the duck. Nobody likes to play like this.",
      "A duck that listens at once, even with 250 ms of delay.",
    ],
    [
      "me.own",
      ["Explorer", "client.js", "me.own"],
      OBJECT + "Object/assign",
      [
        open(
          "Open the page, and set the delay to 250 ms. Swim to the left and to the right.",
          "The duck answers far too late.",
        ),
        [
          "Look at rules.js. SPEED and move have a file of their own now, because both sides need them.",
          at("rules.js"),
        ],
        [
          "In client.js, keep the own duck in me.own. Move it at once, and show it instead of the one from the server.",
          at("client.js"),
          part("5-s2", "client.js", "me.ducks = between", "Object.assign"),
        ],
        again(
          "Save, load the page again, and set 250 ms. Swim.",
          "Your duck in pond B starts at once. The server and player A see it later.",
        ),
      ],
      "Swim, and look at all three ponds. Where is your duck first, and where last?",
      [
        [
          "The duck swims twice as fast.",
          "move is called two times for the same duck, for example in me.step and in between.",
        ],
        [
          "The duck stands still, but swims at the server.",
          "Object.assign has to come after move.",
        ],
      ],
      "This is called client-side prediction. It is a good guess: the player's own program knows the key first, and has the same rules.",
    ],
    quiz(
      "Why can you predict your own duck, but not the one of the other player?",
      "You know your own keys at once",
      ["The own duck is lighter", "The server forbids it"],
      "The keys of the others also have to travel first.",
      3,
    ),
  ),
  task(
    [
      "When the guess was wrong",
      "Number your orders. When the server answers, take its place, and add the orders that it does not know yet.",
      "Two programs calculate the same duck. When one makes a mistake, they are apart for ever.",
      "After each mistake, your duck is right again at once.",
    ],
    [
      "correct",
      ["Explorer", "client.js", "correct"],
      OBJECT + "Array/filter",
      [
        open(
          "Open the page, and press Player B cheats. Look at the ponds B and Server.",
          "The duck is now at two places, and it stays like that.",
        ),
        [
          "In client.js, give each player a counter and a list for orders.",
          at("client.js"),
          part("6-s1", "client.js", "let orders", "let waiting"),
        ],
        [
          "In me.step, put the keys into an order with a number. Send it, and remember it.",
          at("client.js"),
          part("6-s1", "client.js", "me.own ??=", "Object.assign"),
        ],
        ["Take out the old line that sent the keys.", at("client.js")],
        [
          "In server.js, add obey. One order is one step, and it remembers the last number.",
          at("server.js"),
          piece("6-s1", "server.js", "// One order", "function eat"),
        ],
        [
          "In the object server, done takes the place of keys.",
          at("server.js"),
          part("6-s1", "server.js", "const server", "};"),
        ],
        [
          "Call obey when keys arrive. Then take the two lines with move out of serverStep.",
          at("server.js"),
          part("6-s1", "server.js", 'message.type === "keys"'),
        ],
        [
          "At the end of serverStep, send each player the exact place and the number of the last order.",
          at("server.js"),
          part("6-s1", "server.js", "for (const [who, { x, y", "    });"),
        ],
        [
          "In client.js, add correct above listen. Take the place, forget the orders that are done, and repeat the others.",
          at("client.js"),
          part("6-s1", "client.js", "// The server is right", "  }"),
        ],
        [
          "Call it when news arrives.",
          at("client.js"),
          part("6-s1", "client.js", "if (me.own) correct"),
        ],
        again(
          "Save, load the page again, set 250 ms, swim, and press Player B cheats.",
          "The duck jumps away, and is back almost at once. Swimming still answers at once.",
        ),
      ],
      "Leave the for line in correct out, and swim with 250 ms. The duck is pulled back again and again. Put it back.",
      [
        [
          "The duck is pulled back all the time.",
          "The orders that are still on their way have to be repeated.",
        ],
        [
          "The duck does not move at all.",
          "done must be the number from the order, and not the number of the server.",
        ],
      ],
      "This is called reconciliation. The line with server.number also stops a cheater who sends more orders than there were steps.",
    ],
    quiz(
      "You have sent the orders 1 to 20. The news says: done 14. Which ones do you repeat?",
      "15 to 20",
      ["1 to 14", "All 20"],
      "The place from the server already contains 1 to 14.",
      1,
    ),
  ),
  task(
    [
      "Fair hits",
      "Let the server look back at the moment that the player saw.",
      "You see the others as they were some time ago. You aim well, and the server says: missed.",
      "A splash that hits what you see.",
    ],
    [
      "past",
      ["Explorer", "server.js", "splash"],
      OBJECT + "Array/find",
      [
        open(
          "Open the page. Space splashes water now. Set the delay to 250 ms, wait until duck A swims past you, and press Space.",
          "In your pond, the ring touches the duck. But often, the server says: Missed!",
        ),
        [
          "In server.js, give the server a list with the past.",
          at("server.js"),
          part("6-s2", "server.js", "const server", "};"),
        ],
        [
          "In serverStep, remember all ducks of the last 60 steps.",
          at("server.js"),
          part("6-s2", "server.js", "// The last second", "server.past.shift"),
        ],
        [
          "In splash, take the other duck from the moment that the player saw. client.js already sends this time.",
          at("server.js"),
          part("6-s2", "server.js", "// Where was the other", "const hit"),
        ],
        again(
          "Save, load the page again, set 250 ms, and splash.",
          "When the ring touches the duck in your pond, it is a hit.",
        ),
      ],
      "Now look at pond A at the same moment. For player A, the duck was already gone. Which one is right?",
      [
        [
          "Every splash is a hit.",
          "Compare with the place of the splashing duck, and look whether the distance in near is right.",
        ],
        [
          "Nothing has changed.",
          "The list of the past needs copies. Without structuredClone, all entries are the same ducks.",
        ],
      ],
      "This is called lag compensation. The list only holds one second, so nobody can hit something from long ago.",
    ],
    quiz(
      "What is the price of this kind of fairness?",
      "Sometimes you are hit, although you were already behind a wall",
      [
        "The game needs twice as many messages",
        "Players with a fast line are always hit",
      ],
      "The other player still saw you in the open.",
      2,
    ),
  ),
  task(
    [
      "Somebody is gone",
      "Notice when nothing arrives from a player any more, and clean up.",
      "People close the window, or lose their network. Nobody says goodbye then: there is only silence.",
      "After a second, the duck gets pale. After six, it is gone, and nothing breaks.",
    ],
    [
      "heard",
      ["Explorer", "server.js", "leave"],
      "Web/JavaScript/Reference/Operators/delete",
      [
        open(
          "Open the page, and press Cable of player B.",
          "In the ponds of A and of the server, duck B stays there for ever.",
        ),
        [
          "In server.js, remember when something last came from a player. Who was sent away gets a clear answer.",
          at("server.js"),
          part("7-s1", "server.js", "// Who was sent away", "server.heard"),
        ],
        [
          "Give the server the list heard.",
          at("server.js"),
          part("7-s1", "server.js", "const server", "};"),
        ],
        [
          "In serverStep, look how long it is quiet.",
          at("server.js"),
          part("7-s1", "server.js", "Object.entries(server.heard)", "  }"),
        ],
        [
          "Add leave. It takes the player out of every list.",
          at("server.js"),
          piece("7-s1", "server.js", "// Nothing of this", "// Who is wet"),
        ],
        [
          "The points are only written for those who are there.",
          at("server.js"),
          part("7-s1", "server.js", "server.text = Object", ".join"),
        ],
        [
          "In client.js, show when the server has sent you away.",
          at("client.js"),
          part("7-s1", "client.js", 'message.type === "out"'),
        ],
        again(
          "Save, load the page again, and pull the cable. Wait six seconds, and put it back in.",
          "First the duck is pale, and then it is gone. Player B reads: You are out.",
        ),
      ],
      "Pull the cable for only two seconds. What is different?",
      [
        [
          "Cannot read properties of undefined.",
          "Some list still knows the player. Look whether leave has all names.",
        ],
        [
          "Everybody is sent away at once.",
          "heard has to be set for each message, and not only for hello.",
        ],
      ],
      "One second is a good time for a hint, and several seconds for the end. In a tunnel, a phone is quiet for a moment, too.",
    ],
    quiz(
      "How does the server notice that a computer has lost its power?",
      "Nothing arrives any more for some time",
      [
        "The computer sends a last message",
        "The operating system calls the server",
      ],
      "Without power, nobody can say goodbye.",
      3,
    ),
  ),
  task(
    [
      "Come back",
      "Give each player a key, and give the duck and the points back to whoever knows it.",
      "Ten minutes of good play, a short hole in the network, and everything is gone? Then many people never come back.",
      "Pull the cable, wait, put it in again: your points are still there.",
    ],
    [
      "welcome",
      ["Explorer", "server.js", "welcome"],
      "Web/API/Web_Storage_API",
      [
        [
          "In client.js, stop saying hello only once. Make two variables instead.",
          at("client.js"),
          part("7-s2", "client.js", "let key", "let heard"),
        ],
        [
          "At the top of me.step, say hello when nothing was heard for a second. The key goes along.",
          at("client.js"),
          part("7-s2", "client.js", "// Nothing heard", "    }"),
        ],
        [
          "Set heard when news arrives.",
          at("client.js"),
          part("7-s2", "client.js", "newest = message", "heard = now"),
        ],
        [
          "Keep the key from the welcome.",
          at("client.js"),
          part("7-s2", "client.js", 'message.type === "welcome"'),
        ],
        [
          "In server.js, add welcome. Who has the right key gets everything back.",
          at("server.js"),
          piece("7-s2", "server.js", "// Who knows", "// Only the list"),
        ],
        [
          "Give the server the lists keys and gone.",
          at("server.js"),
          part("7-s2", "server.js", "const server", "};"),
        ],
        [
          "Call welcome for hello.",
          at("server.js"),
          part("7-s2", "server.js", 'message.type === "hello") welcome'),
        ],
        [
          "Before leave deletes everything, it puts the duck and the points into gone.",
          at("server.js"),
          piece("7-s2", "server.js", "// Only the list", "// Who is wet"),
        ],
        again(
          "Save, load the page again, and collect some crumbs. Pull the cable, wait seven seconds, and put it back in.",
          "The duck is at its old place, with its old points.",
        ),
      ],
      "Look at the ping line of player B while the cable is out: No connection. Players can wait when they know what is going on.",
      [
        [
          "The points are 0 after coming back.",
          "The key is not sent with hello, or it is not kept after the welcome.",
        ],
        [
          "Nobody appears at the beginning.",
          "heard must begin with -1000, so that the first hello is sent at once.",
        ],
      ],
      "Never use the name of a player as proof. Everybody can see it. In a real game, the key has to be long, from a safe source of chance, and must travel through a protected line.",
    ],
    quiz(
      "Why does the server not simply ask for the name?",
      "Anybody could type the name of somebody else",
      [
        "Names are too long for messages",
        "Two players never have the same name",
      ],
      "A key that only the player knows is a proof.",
      1,
    ),
  ),
  task(
    [
      "Ready, steady, go",
      "Build a round with a lobby, three seconds to breathe, twenty seconds of play and a winner.",
      "Until now, everybody plays from the moment of arrival. A fair game begins for all at the same time.",
      "A whole game for two.",
    ],
    [
      "round",
      ["Explorer", "round.js", "enter"],
      OBJECT + "Set",
      [
        [
          "Make the file round.js. A round is always in one of four phases, and enter is the only way into another one.",
          "Explorer ▸ New File",
          whole("8-s1", "round.js"),
        ],
        [
          "In index.html, load it before server.js.",
          at("index.html"),
          part("8-s1", "index.html", "rules.js", "server.js"),
        ],
        [
          "In server.js, answer to ready instead of ping.",
          at("server.js"),
          part("8-s1", "server.js", 'message.type === "ready"'),
        ],
        [
          "At the beginning of serverStep, look at the clock of the round.",
          at("server.js"),
          part("8-s1", "server.js", "function serverStep", "roundStep"),
        ],
        [
          "Below, only count crumbs while the game is played.",
          at("server.js"),
          part("8-s1", "server.js", 'round.phase === "play"'),
        ],
        [
          "Send the phase and the line of text with the news.",
          at("server.js"),
          part("8-s1", "server.js", "const news"),
        ],
        [
          "In client.js, take over both.",
          at("client.js"),
          part("8-s1", "client.js", "me.phase = message", "me.text = message"),
        ],
        [
          "Only swim while the game is played. Outside of it, Space means: I am ready. The lines with asked and ping are not needed any more.",
          at("client.js"),
          piece(
            "8-s1",
            "client.js",
            "      const keys = me.phase",
            "    // What has no",
          ),
        ],
        again(
          "Save everything, load the page again, and press Space.",
          "Player A gets ready, too. Three seconds later, the game begins. Collect crumbs, and splash!",
        ),
      ],
      "Play a round with 250 ms and 20% loss. It is not perfect, but it is still a game.",
      [
        [
          "The round never begins.",
          "Both players have to be ready. Player A presses the key every four seconds.",
        ],
        [
          "The time is different in both ponds.",
          "Only the server may have a clock. The players just show its text.",
        ],
      ],
      "A change of phase goes to everybody inside of the normal news. So a lost message does no harm, and somebody who comes back knows at once what is going on.",
    ],
    quiz(
      "Who decides that the round is over?",
      "The server, and it tells everybody",
      [
        "The player with the most points",
        "Each player, when the own clock says so",
      ],
      "Two clocks are never quite the same.",
      2,
    ),
  ),
  task(
    [
      "Test a bad network",
      "Let two robots play a whole round in a slow network with losses, and check the result.",
      "On your desk, every network is perfect. Mistakes only show up when it is bad, and then you want to find them before your players do.",
      "A page with five rules that are all green.",
    ],
    [
      "test.js",
      ["Explorer", "test.html", "Network test"],
      OBJECT + "structuredClone",
      [
        [
          "Look at steps.js and main.js. The steps have their own file, so the test can use them without any picture.",
          at("steps.js"),
        ],
        [
          "Make test.js. It sets a bad network, gives both players robots, and runs 40 seconds in a moment.",
          "Explorer ▸ New File",
          whole("8-s2", "test.js"),
        ],
        [
          "Make test.html. It loads everything except for the pictures.",
          "Explorer ▸ New File",
          whole("8-s2", "test.html"),
        ],
        open(
          "Save both, and open test.html.",
          "The winner, and five green rules.",
          "test.html",
        ),
        [
          "Now build in a mistake. In client.js, set LATE to 50, save, and load the test again.",
          at("client.js"),
          { see: "The other duck jumps far too often, and the rule is red." },
        ],
        ["Put the 250 back.", at("client.js")],
      ],
      "Change the 11 in net.js to another number. The losses hit other messages now, and the rules should still be green.",
      [
        [
          "pressed is not defined.",
          "test.js has to bring its own keysOf and pressed, because page.js is not loaded.",
        ],
        [
          "It is always red.",
          "Look at the number in the line. When it is just above the limit with several seeds, the limit is too strict.",
        ],
      ],
      "Two friends with two real computers are the next test. In Unity, Unreal and Godot, the same ideas have ready parts. The course Multiplayer in Godot goes on from here.",
    ],
    quiz(
      "Your game works well on your desk. What do you test before you give it to others?",
      "The same round with delay and lost messages",
      ["The same round once more", "Only the menu"],
      "That is the normal state for your players.",
      1,
    ),
  ),
];

export default lessonsOf(course, tasks);
