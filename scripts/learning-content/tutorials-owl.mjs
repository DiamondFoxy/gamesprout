// Tutorials: Card Game in Godot. Shorthand is documented in common.mjs, and `second` is the
// other task of a lesson. Every step was done in Godot 4.8 on 2 January 2027 and filmed
// (scripts/videos/godot). The videos show the same steps in the same order.
import { lessonsOf, quiz } from "./code-lessons.mjs";
import * as c from "./owl-cards.mjs";

const D = "https://docs.godotengine.org/en/stable/";
const CLASS = "classes/class_";
const RUN = "Run bar ▸ Run Current Scene (F6)";
const script = (name, more) => `Script ▸ ${name}${more ? " ▸ " + more : ""}`;
const tree = (...names) => ["Scene", ...names].join(" ▸ ");
const pre = [
  "Godot 4.3 or newer, with the project of this task. You can download it above the steps",
  "You know variables, functions and signals, for example from GDScript for Beginners",
];
/** Lines of a finished file, from one text to another one. */
const code = (task, name, first, last = first) => {
  const rows = c.projects[task].end[name].trimEnd().split("\n");
  const a = rows.findIndex((row) => row.includes(first));
  const b = rows.findIndex((row, n) => n >= a && row.includes(last));
  if (a < 0 || b < 0)
    throw Error(`${task}: not in ${name}: ${first} … ${last}`);
  return { code: ["gdscript", rows.slice(a, b + 1).join("\n")] };
};
const guide = (name, at, docs, steps, check, mistakes, notes) => ({
  ...{ name, at: [at], panel: at[0], docs: D + docs, steps, check, mistakes },
  ...(notes ? { notes } : {}),
});
const task = ([title, goal, why, result], godot, q) => ({
  ...{ task: title, goal, why, result, engines: ["godot"], pre, godot, q },
});

const tasks = [
  task(
    [
      "One card",
      "Fill an empty card with data.",
      "A card game can have hundreds of cards. If each one is only a line of data, the hundredth is as easy as the first.",
      "A storm on a card.",
    ],
    guide(
      "show_card",
      ["Script", "card.gd", "show_card"],
      CLASS + "dictionary.html",
      [
        [
          "Open card.tscn, an empty card. Then open cards.gd.",
          "FileSystem ▸ cards.gd",
        ],
        [
          "Look at ALL. Each card has a short name, such as peck, and everything that stands on it.",
          script("cards.gd", "ALL"),
          code("1-s1", "cards.gd", "const ALL", "}"),
        ],
        [
          "Attach a script to Card. show_card looks the name up, and fills the card.",
          script("card.gd", "show_card"),
          code("1-s1", "card.gd", "func show_card", "Art.texture"),
        ],
        [
          "In main.tscn, attach a script to Main, and ask the card for a storm.",
          script("main.gd", "_ready"),
          code("1-s1", "main.gd", "func _ready", "show_card"),
        ],
        ["Run the scene.", RUN, { see: "Storm, 2, 16 damage." }],
      ],
      "Write a card of your own into ALL, for which there is a picture already, and show it.",
      [
        [
          "Error: Invalid access to key.",
          "This name does not stand in ALL. Look at small and capital letters.",
        ],
        [
          "The card has no picture.",
          "The picture has to have the same name as the card: storm and storm.svg.",
        ],
      ],
      "class_name Cards makes the list known in the whole project, without a node.",
    ),
    quiz(
      "You want to add a new card. What is needed?",
      "A new line in cards.gd, and a picture",
      ["A new scene", "A new script"],
      "The scene is only the frame. What stands on it comes from the data.",
      2,
    ),
  ),
  task(
    [
      "A hand like a fan",
      "Arrange five cards in an arc.",
      "People hold cards in a fan because they see all of them this way. On the screen, this small turn tells them at once: these are mine.",
      "Five cards that come together.",
    ],
    guide(
      "lay_out",
      ["Script", "main.gd", "lay_out"],
      CLASS + "tween.html",
      [
        ["Delete Card below Hand.", tree("Hand", "Card")],
        [
          "In card.gd, add a home and a tilt. go_home lets the card slide there.",
          script("card.gd", "go_home"),
          code("1-s2", "card.gd", "func go_home", '"rotation"'),
        ],
        [
          "In main.gd, make five cards, and give each one its place. side counts from the middle.",
          script("main.gd", "lay_out"),
          code("1-s2", "main.gd", "func lay_out", "go_home"),
        ],
        [
          "Run the scene.",
          RUN,
          { see: "The outer cards lie lower, and are turned." },
        ],
      ],
      "Try it with 3 and with 9 cards. Does it still look right? Change the 105.",
      [
        [
          "All cards lie on top of each other.",
          "side has to be a number with a point: divide by 2.0, and not by 2.",
        ],
        [
          "The cards turn around their corner.",
          "Set Pivot Offset of Card to the middle of its lower edge: 65, 176.",
        ],
      ],
    ),
    quiz(
      "There are five cards. Which side does the third one have?",
      "0",
      ["3", "2"],
      "It lies in the middle. To the left it goes -1, -2, and to the right 1, 2.",
      3,
    ),
  ),
  task(
    [
      "Draw, discard, shuffle",
      "Put the rules into a class that knows nothing about pictures.",
      "Rules and pictures in one script get in each other's way soon. Apart, you can change one without breaking the other, and test the rules alone.",
      "Three piles, and a hand that is really drawn.",
    ],
    guide(
      "RefCounted",
      ["Script", "fight.gd"],
      CLASS + "refcounted.html",
      [
        ["Open fight.gd. It is a class without a node.", script("fight.gd")],
        [
          "Add the three piles. The draw pile is a shuffled copy of the deck.",
          script("fight.gd", "_init"),
          code("2-s1", "fight.gd", "var draw_pile", "shuffle"),
        ],
        [
          "Write draw. When the pile is empty, the discarded cards are shuffled, and begin anew.",
          script("fight.gd", "draw"),
          code("2-s1", "fight.gd", "func draw", "pop_back"),
        ],
        [
          "In main.gd, make a deck and a fight, and show its hand.",
          script("main.gd", "show_fight"),
          code("2-s1", "main.gd", "func show_fight", "Discard.text"),
        ],
        [
          "Run the scene, and run it again.",
          RUN,
          { see: "Another hand each time, and 4 cards to draw." },
        ],
      ],
      "Call fight.draw(20) instead of 5. Nine cards come, and there is no error.",
      [
        [
          "The deck gets smaller with each fight.",
          "duplicate is missing. Without it, the fight takes cards out of the real deck.",
        ],
        ["Always the same hand.", "shuffle has to be called in _init."],
      ],
    ),
    quiz(
      "Why does the fight take a copy of the deck?",
      "So that the real deck stays whole",
      ["So that there are more cards", "Because shuffle needs two lists"],
      "The fight takes cards away from its piles. The deck should still have them afterwards.",
      2,
    ),
  ),
  task(
    [
      "Cards that rise",
      "Let a card come up when the mouse points at it.",
      "In a fan, each card covers the next one. Instead of making everything smaller, let the one that matters come to the front.",
      "A card that can be read without a click.",
    ],
    guide(
      "mouse_entered",
      ["Script", "card.gd", "rise"],
      CLASS + "control.html",
      [
        [
          "In card.gd, connect mouse_entered and mouse_exited.",
          script("card.gd", "_ready"),
          code("2-s2", "card.gd", "func _ready", "mouse_exited"),
        ],
        [
          "Write rise: to the front, straight, higher and a little larger. go_home does the opposite.",
          script("card.gd", "rise"),
          code("2-s2", "card.gd", "func rise", "1.15"),
        ],
        [
          "Run the scene, and go over the cards.",
          RUN,
          { see: "One card at a time comes up." },
        ],
      ],
      "Go quickly from left to right. Does every card go home again?",
      [
        [
          "The card trembles at its lower edge.",
          "It rises away from the mouse, and falls back. Let it rise less, or make it larger.",
        ],
        [
          "Nothing happens.",
          "Something lies on top, and takes the mouse. Its Mouse Filter has to be Ignore.",
        ],
      ],
    ),
    quiz(
      "What does z_index = 1 do?",
      "It draws this card in front of its neighbors",
      ["It makes the card larger", "It moves the card up"],
      "All others have 0, so 1 lies above them.",
      2,
    ),
  ),
  task(
    [
      "Pull to play",
      "Play a card by pulling it up.",
      "A click is quick, but pulling feels like putting a card on the table. And whoever changes their mind simply lets go.",
      "Cards that go from the hand onto the table.",
    ],
    guide(
      "_gui_input",
      ["Script", "card.gd", "_gui_input"],
      "tutorials/inputs/inputevent.html",
      [
        [
          "In card.gd, add the signal played, and remember whether the card is held. Move it with the mouse.",
          script("card.gd", "_gui_input"),
          code("3-s1", "card.gd", "func _gui_input", "event.relative"),
        ],
        [
          "Look at the line with 190. Above it, the card is played. Below it, it goes home.",
          script("card.gd", "_gui_input"),
          code("3-s1", "card.gd", "if position.y", "go_home"),
        ],
        [
          "In fight.gd, write play. The card goes from the hand to the discarded ones.",
          script("fight.gd", "play"),
          code("3-s1", "fight.gd", "func play", "return true"),
        ],
        [
          "In main.gd, listen to each card, and show the fight anew.",
          script("main.gd", "play"),
          code("3-s1", "main.gd", "func play", "show_fight"),
        ],
        ["Run the scene, and play two cards.", RUN, { see: "Discard: 2" }],
      ],
      "Pull a card up only a little, and let go. It has to come back.",
      [
        [
          "A card slides home while I am pulling it.",
          "The mouse has left it for a moment. go_home has to do nothing while held is true.",
        ],
        [
          "Another card disappears, with the same name.",
          "The played card needs an empty id, so that main.gd knows which one has to go.",
        ],
      ],
    ),
    quiz(
      "What does event.relative tell in a mouse movement?",
      "How far the mouse has moved since the last event",
      ["Where the mouse is on the screen", "Which card is below the mouse"],
      "Adding it to the position lets the card follow.",
      1,
    ),
  ),
  task(
    [
      "Three acorns",
      "Give each turn a limit, and each card a price.",
      "With everything allowed, there is only one way to play. With three acorns and five cards, every turn is a small puzzle.",
      "A hand in which not everything fits.",
    ],
    guide(
      "energy",
      ["Script", "fight.gd", "energy"],
      "tutorials/scripting/gdscript/gdscript_basics.html",
      [
        [
          "In fight.gd, add energy.",
          script("fight.gd"),
          code("3-s2", "fight.gd", "var energy"),
        ],
        [
          "Let play look at the price first. It gives back whether it worked.",
          script("fight.gd", "play"),
          code("3-s2", "fight.gd", "func play", "return true"),
        ],
        [
          "In main.gd, send a card home when it cannot be paid, and show the acorns.",
          script("main.gd", "play"),
          code("3-s2", "main.gd", "func play", "		return"),
        ],
        [
          "Run the scene, and try to play all cards.",
          RUN,
          { see: "0 of 3, and the next card slides back." },
        ],
      ],
      "Set energy to 2, and then to 5. With which number do you think the longest about a turn?",
      [
        [
          "The acorns get negative.",
          "The question has to come before energy is made smaller.",
        ],
        [
          "The card disappears, although it is too expensive.",
          "main.gd has to ask for the answer of play: if not fight.play(card.id).",
        ],
      ],
    ),
    quiz(
      "Why does play give back true or false?",
      "So that the picture knows whether the card was really played",
      ["So that Godot does not show an error", "To count the cards"],
      "The rules decide, and the picture only asks.",
      2,
    ),
  ),
  task(
    [
      "Damage and block",
      "Let cards do something, with a word and a number.",
      "With two small effects, you have the whole question of such games: do I hurt the other one, or protect myself?",
      "Two bars that change.",
    ],
    guide(
      "data.get",
      ["Script", "fight.gd", "play"],
      CLASS + "dictionary.html",
      [
        [
          "In cards.gd, add what each card does.",
          script("cards.gd", "ALL"),
          code("4-s1", "cards.gd", "const ALL", "}"),
        ],
        [
          "In fight.gd, add the health of both, and the block. play reads the effects.",
          script("fight.gd", "play"),
          code("4-s1", "fight.gd", "foe_health -=", "block +="),
        ],
        [
          "In main.gd, show the bars, and look after each card whether the fight is over.",
          script("main.gd", "look_for_end"),
          code("4-s1", "main.gd", "func look_for_end", "eggs are gone"),
        ],
        [
          "Run the scene, and play three cards.",
          RUN,
          { see: "The red bar gets shorter." },
        ],
      ],
      "Write a card that does both: 4 damage and 3 block. You need only one line.",
      [
        [
          "Error: Invalid access to key damage.",
          'Feathers has no damage. data.get("damage", 0) gives 0 then.',
        ],
        [
          "The bar does not move.",
          "max_value of the bar has to fit to the health.",
        ],
      ],
    ),
    quiz(
      'What is data.get("block", 0) for the card Peck?',
      "0",
      ["6", "An error"],
      "Peck has no block, so the second value is the answer.",
      1,
    ),
  ),
  task(
    [
      "The thief strikes back",
      "End a turn: the fox attacks, and five new cards come.",
      "Without an answer, it is no fight. The change between your turn and the other one gives the game its rhythm.",
      "Turn after turn, until somebody gives up.",
    ],
    guide(
      "end_turn",
      ["Script", "fight.gd", "end_turn"],
      "getting_started/step_by_step/signals.html",
      [
        [
          "In fight.gd, write end_turn: cards away, the thief acts, and a new hand.",
          script("fight.gd", "end_turn"),
          code("4-s2", "fight.gd", "func end_turn", "draw(HAND)"),
        ],
        [
          "Write foe_acts. Block takes the damage first.",
          script("fight.gd", "foe_acts"),
          code("4-s2", "fight.gd", "func foe_acts", "health -="),
        ],
        [
          "In main.gd, connect the button End turn.",
          script("main.gd", "end_turn"),
          code("4-s2", "main.gd", "func end_turn", "look_for_end"),
        ],
        [
          "Run the scene, and play two turns.",
          RUN,
          { see: "The owl loses 8, or less with Feathers." },
        ],
      ],
      "Leave out the line block = 0. Play five turns. Why do most games take the block away?",
      [
        [
          "The owl gets healthier when the block is large.",
          "maxi(damage - block, 0) is needed. Otherwise, the damage becomes negative.",
        ],
        [
          "No new cards come.",
          "draw(HAND) has to be the last line of end_turn.",
        ],
      ],
    ),
    quiz(
      "The owl has 5 block, and the fox attacks with 8. How much health is lost?",
      "3",
      ["8", "5"],
      "The block takes 5, and the rest gets through.",
      2,
    ),
  ),
  task(
    [
      "Show what will come",
      "Write above the fox what it will do next.",
      "Guessing is not thinking. As soon as players know what comes, each turn becomes a real decision.",
      "Attacks for 8, above the fox.",
    ],
    guide(
      "Intent",
      ["Scene", "Main", "Intent"],
      CLASS + "label.html",
      [
        [
          "In main.gd, show the next attack in Intent.",
          script("main.gd", "show_fight"),
          code("5-s1", "main.gd", "Intent.text", "FoeBlock.text"),
        ],
        [
          "In fight.gd, give the thief a block, too. hit_foe takes it away first.",
          script("fight.gd", "hit_foe"),
          code("5-s1", "fight.gd", "func hit_foe", "foe_health -="),
        ],
        [
          "Run the scene.",
          RUN,
          { see: "The attack that stands there really comes." },
        ],
      ],
      "Play one fight with a hand over the sign, and one without. In which one did you think more?",
      [
        [
          "The sign says 8, and 7 health are lost.",
          "Look at your block. It has taken 1.",
        ],
        [
          "The text cannot be read.",
          "It lies above a bright picture. Move one of them.",
        ],
      ],
    ),
    quiz(
      "Why do many card games show what the enemy will do?",
      "So that players can plan, and not only hope",
      ["So that the enemy is weaker", "Because there is room for it"],
      "A loss is fair when you have seen it coming.",
      2,
    ),
  ),
  task(
    [
      "A list of moves",
      "Give the fox a plan that it follows.",
      "An enemy with four moves in a fixed order has a character. After two fights you know it, and feel clever.",
      "Attack, attack, block, and a large attack.",
    ],
    guide(
      "next_move",
      ["Script", "fight.gd", "next_move"],
      "tutorials/scripting/gdscript/gdscript_basics.html",
      [
        [
          "In fight.gd, write the moves as a list. Each one is a word and a number.",
          script("fight.gd", "_init"),
          code("5-s2", "fight.gd", "moves = [["),
        ],
        [
          "Write next_move. The remainder brings it back to the first move. foe_acts uses the same function.",
          script("fight.gd", "next_move"),
          code("5-s2", "fight.gd", "func next_move", "turn += 1"),
        ],
        [
          "In main.gd, make a sentence out of the move.",
          script("main.gd", "tell"),
          code("5-s2", "main.gd", "func tell", "Blocks %d"),
        ],
        [
          "Run the scene, and watch three turns.",
          RUN,
          { see: "Blocks 8 in the third turn." },
        ],
      ],
      "Write a fox that only blocks, and attacks once with 30. Is this exciting or boring?",
      [
        [
          "The sign shows another move than the one that comes.",
          "Both have to ask next_move, and turn may grow only after the move.",
        ],
        [
          "Error after the fourth turn.",
          "% moves.size() is missing, so the list ends.",
        ],
      ],
    ),
    quiz(
      "There are 4 moves, and turn is 5. Which move comes?",
      "The second one",
      ["The fifth one", "The first one"],
      "5 % 4 is 1, and counting begins at 0.",
      2,
    ),
  ),
  task(
    [
      "Cards with two effects",
      "Add Hoot, Nest and Dive.",
      "Simple cards teach the rules. Cards with two effects make players look at their hand and ask: in which order?",
      "Three cards that change your turn.",
    ],
    guide(
      "draw",
      ["Script", "cards.gd", "ALL"],
      CLASS + "dictionary.html",
      [
        [
          "In cards.gd, add the three cards.",
          script("cards.gd", "ALL"),
          code("6-s1", "cards.gd", '"hoot"', '"dive"'),
        ],
        [
          "In fight.gd, add a line for each new word. Drawing comes last.",
          script("fight.gd", "play"),
          code("6-s1", "fight.gd", 'data.get("hurt"', 'data.get("draw"'),
        ],
        [
          "In main.gd, put them into the deck for this test.",
          script("main.gd", "deck"),
          code("6-s1", "main.gd", "var deck"),
        ],
        [
          "Run the scene, and play them.",
          RUN,
          { see: "Hoot brings a new card at once." },
        ],
      ],
      "Think of a card that is only good together with another one. Write both down.",
      [
        [
          "Hoot can draw itself.",
          "The card has to leave the hand before draw is called.",
        ],
        [
          "Dive does not hurt the owl.",
          "The word in cards.gd and the word in play have to be the same.",
        ],
      ],
    ),
    quiz(
      "Why is it good to play Hoot first in a turn?",
      "The new card may change what you do with your acorns",
      ["It gets weaker later", "It costs nothing then"],
      "First look at all possibilities, and then decide.",
      1,
    ),
  ),
  task(
    [
      "A sleepy thief",
      "Add an effect that lasts for several turns.",
      "Damage counts now. An effect that stays is a plan for later, and this makes a turn larger than itself.",
      "Weaker attacks, and a number that gets smaller.",
    ],
    guide(
      "sleep",
      ["Script", "fight.gd", "next_move"],
      "tutorials/scripting/gdscript/gdscript_basics.html",
      [
        [
          "In cards.gd, add Lullaby.",
          script("cards.gd", "ALL"),
          code("6-s2", "cards.gd", '"lullaby"'),
        ],
        [
          "In fight.gd, take sleep off each attack in next_move, and make it smaller by 1 after each turn.",
          script("fight.gd", "next_move"),
          code("6-s2", "fight.gd", "func next_move", "sleep = maxi"),
        ],
        [
          "In main.gd, show it, and put a Lullaby into the deck.",
          script("main.gd", "show_fight"),
          code("6-s2", "main.gd", "Sleep.text"),
        ],
        [
          "Run the scene, and play Lullaby.",
          RUN,
          { see: "Attacks for 4 instead of 7, at once." },
        ],
      ],
      "Play two lullabies in one turn. Is the effect too strong? Which number would you change?",
      [
        [
          "The sign above the fox does not change.",
          "sleep has to be taken off in next_move, and not in foe_acts.",
        ],
        [
          "The fox sleeps for ever.",
          "The line that makes sleep smaller is missing at the end of foe_acts.",
        ],
      ],
    ),
    quiz(
      "Sleep is 3, and the attack is 2. What happens?",
      "The attack does 0 damage",
      ["The owl gets 1 health", "The fox loses 1 health"],
      "maxi keeps the number from going below 0.",
      1,
    ),
  ),
  task(
    [
      "One of three",
      "Let players choose a new card after each victory.",
      "This is the moment for which people play deck games: three cards, one choice, and a deck that nobody else has.",
      "A deck that grows with you.",
    ],
    guide(
      "offer",
      ["Script", "main.gd", "offer"],
      CLASS + "button.html",
      [
        [
          "In fight.gd, take the health of the owl from outside, so that it stays from fight to fight.",
          script("fight.gd", "_init"),
          code("7-s1", "fight.gd", "func _init", "draw(HAND)"),
        ],
        [
          "In main.gd, write offer and take. Three names are chosen by chance, and each button gets one.",
          script("main.gd", "offer"),
          code("7-s1", "main.gd", "func offer", "	begin()"),
        ],
        [
          "Run the scene, and win a fight.",
          RUN,
          { see: "Three cards, and the next fight." },
        ],
      ],
      "Add a fourth button: No card. When is this the best choice?",
      [
        [
          "I get two cards with one click.",
          "The button is still connected from the last time. Disconnect the old one first.",
        ],
        [
          "Some cards cannot be seen in the next fight.",
          "They were hidden during the choice. Give them an empty id, so that new ones are made.",
        ],
      ],
    ),
    quiz(
      "Why can a smaller deck be better than a large one?",
      "The best cards come more often",
      ["It is shuffled faster", "The thieves get weaker"],
      "With each weak card, you wait longer for the strong ones.",
      2,
    ),
  ),
  task(
    [
      "Three nights",
      "Let a marten, a fox and a badger come one after the other.",
      "One fight is a puzzle. Three fights with the same health are a journey: is it worth losing 5 now, if it ends the fight sooner?",
      "A whole night watch, with a new start.",
    ],
    guide(
      "FOES",
      ["Script", "main.gd", "FOES"],
      CLASS + "array.html",
      [
        [
          "In fight.gd, take the thief from outside, too.",
          script("fight.gd", "_init"),
          code("7-s2", "fight.gd", "func _init", "moves = foe.moves"),
        ],
        [
          "In main.gd, write the three thieves down as data, and count the nights.",
          script("main.gd", "FOES"),
          code("7-s2", "main.gd", "const FOES", "]"),
        ],
        [
          "Run the scene, and play all three nights.",
          RUN,
          { see: "The nest is safe!" },
        ],
      ],
      "Put the badger first. How many people would play a second time?",
      [
        [
          "Error after the third night.",
          "Ask whether night is the size of FOES before the next fight begins.",
        ],
        [
          "The bar of the badger is always full.",
          "max_value has to be set for each thief.",
        ],
      ],
    ),
    quiz(
      "The health stays from night to night. What changes for the player?",
      "A quick but careless victory has a price",
      ["Nothing at all", "The last thief gets weaker"],
      "So each fight is a part of something larger.",
      1,
    ),
  ),
  task(
    [
      "Feel each hit",
      "Let numbers fly, and the hurt animal shake.",
      "Your rules are right already. But players do not read rules, they feel them. A quarter of a second of shaking says more than a bar.",
      "Hits that you notice without reading.",
    ],
    guide(
      "create_tween",
      ["Script", "main.gd", "hurt"],
      CLASS + "tween.html",
      [
        [
          "In main.gd, write hurt: a number that flies away, a shake, and a red moment.",
          script("main.gd", "hurt"),
          code("8-s1", "main.gd", "func hurt", "Color.WHITE"),
        ],
        [
          "In play and in end_turn, compare the health before and after. Call hurt only when something was lost.",
          script("main.gd", "play"),
          code("8-s1", "main.gd", "func play", "look_for_end"),
        ],
        ["Run the scene.", RUN, { see: "-6 flies away above the fox." }],
      ],
      "Let the shake grow with the damage. A storm should feel different from a peck.",
      [
        [
          "The fox wanders across the screen.",
          "The last step of the shake has to bring it back to its place.",
        ],
        [
          "The numbers stay for ever, and nobody sees them.",
          "queue_free has to come at the end of the tween.",
        ],
      ],
    ),
    quiz(
      "The block was strong enough, and no health was lost. What should be shown?",
      "No red number, because nobody was hurt",
      ["-0 in red", "The same shake as always"],
      "An answer has to fit to what has happened.",
      1,
    ),
  ),
  task(
    [
      "500 nights in a second",
      "Let a program play, and compare the rewards.",
      "You cannot feel whether a card is a little too strong. A program that plays 500 nights can measure it.",
      "A list of cards, with how often each one wins.",
    ],
    guide(
      "Tester",
      ["Scene", "Tester"],
      CLASS + "refcounted.html",
      [
        [
          "Open tester.tscn, and attach a script to Tester. It plays 500 nights for each reward.",
          script("tester.gd", "_ready"),
          code("8-s2", "tester.gd", "func _ready", "quit"),
        ],
        [
          "Write play_night. It uses the same class Fight as the game.",
          script("tester.gd", "play_night"),
          code("8-s2", "tester.gd", "func play_night", "return true"),
        ],
        [
          "Write play_turn, a simple player: first the block that is needed, and then the best card.",
          script("tester.gd", "play_turn"),
          code("8-s2", "tester.gd", "func play_turn", "fight.play(best)"),
        ],
        [
          "Run this scene with F6, and look at Output.",
          RUN,
          { see: "none 66%, nest 86% …" },
        ],
      ],
      "Change one number in cards.gd, and run it again. How much does 1 damage more change?",
      [
        [
          "Every reward is worse than none.",
          "Perhaps your tester plays badly. Ours attacked at first when it should have blocked, and good cards looked weak.",
        ],
        [
          "The numbers change each time.",
          "A little is normal, because the cards are shuffled. Play more nights, and compare only clear differences.",
        ],
      ],
      "In our first version, Dive did 9 damage, and made the deck worse: 29 of 100 nights instead of 71. Only the tester has shown it.",
    ),
    quiz(
      "Why can the tester play without any picture?",
      "The rules are in a class that does not know about pictures",
      ["It is a faster computer", "Godot hides the window"],
      "This is the reward for the work in lesson 2.",
      2,
    ),
  ),
];

export default lessonsOf("card-game-in-godot", tasks);
