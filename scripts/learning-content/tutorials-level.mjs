// Tutorials: Level Design 101. Shorthand is documented in common.mjs, and `second` is the
// other task of a lesson. Every step was done in Godot 4.8 on 28 December 2026 and filmed
// (scripts/videos/godot). The videos show the same steps in the same order.
import * as c from "./level-design.mjs";

const D = "https://docs.godotengine.org/en/stable/";
const RUN = "Run bar ▸ Run Current Scene (F6)";
const LEVEL = "Script ▸ level.gd";
const MAP = "Script ▸ level.gd ▸ MAP";
const KEY = "Game window ▸ key M";
const pre = [
  "Godot 4.3 or newer, with the project of this task. You can download it above the steps",
  "You can open a project, run a scene with F6, and change a line in a script. The level is drawn with letters, and the list of letters stands at its top",
];
/** The finished map. Its rows with only air are needed, too, because they count. */
const map = (task) => ({
  code: ["text", c.projects[task].end["level.gd"].split('"""')[1].trim()],
});
/** Lines of a finished script, from one text to another one. */
const code = (task, first, last = first) => {
  const rows = c.projects[task].end["level.gd"].split("\n");
  const a = rows.findIndex((row) => row.includes(first));
  const b = rows.findIndex((row, n) => n >= a && row.includes(last));
  if (a < 0 || b < 0) throw Error(`${task}: not in the level: ${first}`);
  return { code: ["gdscript", rows.slice(a, b + 1).join("\n")] };
};
const godot = (name, at, docs, steps, check, mistakes, notes) => ({
  ...{ name, at: [at], panel: at[0], docs: D + docs, steps, check, mistakes },
  ...(notes ? { notes } : {}),
});
const quiz = (question, right, wrong, why, place = 2) => [
  "choice",
  question,
  [right, ...wrong],
  0,
  why,
  place,
];
const task = ([title, goal, why, result], guide, q) => ({
  ...{ task: title, goal, why, result, engines: ["godot"], pre },
  godot: guide,
  q,
});
const STRINGS = "tutorials/scripting/gdscript/gdscript_basics.html";
const BODY = "tutorials/physics/using_character_body_2d.html";

const tasks = [
  task(
    [
      "Draw a gray level",
      "Draw a first level with letters, and play it a few seconds later.",
      "A level is good when it is fun in gray. Pictures make it prettier, but they do not repair a boring way.",
      "A small level with a gap, steps and coins, made of gray blocks.",
    ],
    godot(
      "MAP",
      ["Script", "level.gd", "MAP"],
      STRINGS + "#literals",
      [
        [
          "Press F6, and walk to the goal.",
          RUN,
          { see: "Four seconds, and nothing to do." },
        ],
        [
          "Open level.gd, and read the list of letters above the map.",
          LEVEL,
          { see: "S is the start, G the goal, # ground, and . air." },
        ],
        [
          "Draw a gap, two steps, a goal that lies higher, and some coins.",
          MAP,
          map("1-s1"),
        ],
        [
          "Press F6, and play it.",
          RUN,
          { see: "Now there is something to do." },
        ],
        [
          "Press M to see the whole level, and M again to go on.",
          KEY,
          { see: "Something new every few steps." },
        ],
      ],
      "Close your eyes, and tell somebody the level from memory. What you forget was not important.",
      [
        [
          "The hero falls into nothing at once.",
          "There is no # below the S. All rows begin at the left edge, so count the letters.",
        ],
        [
          "The ground is moved to the side.",
          "A letter is missing in one row. Air in front of something has to be written with points. Only at the end of a row, you can leave it out.",
        ],
      ],
      "In your own projects, you can paint levels with a TileMapLayer. The course Godot 4 Fundamentals shows how. Letters are only the fastest way to try ideas.",
    ),
    quiz(
      "Why do you begin a level in gray?",
      "You can change it in seconds",
      [
        "Gray levels load faster for players",
        "Players like gray more than colors",
      ],
      "Each picture makes a change more expensive. So find the fun first.",
      1,
    ),
  ),
  task(
    [
      "Measure the jump",
      "Work out how high and how far the hero jumps, and build with it.",
      "Every gap and every wall of a level depends on the jump. If you guess, some places are impossible, and others are boring.",
      "Two numbers, 2.5 blocks up and 4 blocks far, and a level that respects them.",
    ],
    godot(
      "Output",
      ["Bottom panel", "Output"],
      BODY,
      [
        [
          "Press F6. Try to cross the gap.",
          RUN,
          { see: "It is five blocks wide, and nobody can do it." },
        ],
        [
          "Work out both numbers from the speed, the jump and the gravity of the hero.",
          LEVEL + " ▸ _ready",
          code("1-s2", "var time", "Far:"),
        ],
        [
          "Press F6, and read the panel Output.",
          "Bottom panel ▸ Output",
          { see: "Up: 2.5 blocks. Far: 4.0 blocks." },
        ],
        [
          "Take about three quarters of it: a gap of three, and a step of two.",
          MAP,
          map("1-s2"),
        ],
        [
          "Press F6, and go through it.",
          RUN,
          { see: "It works, and it still feels like a jump." },
        ],
      ],
      "Change SPEED in hero.gd to 300, and run it again. Both the numbers and the feeling of the whole level change. So decide about the hero before you build ten levels.",
      [
        [
          "You can do it, but your friends cannot.",
          "You trained for days. Keep the longest jumps for secrets.",
        ],
        [
          "The hero does not reach a gap of four, although the number says so.",
          "It is only possible from the very last edge. So nobody should need it.",
        ],
      ],
      "The height is the jump squared, divided by two times the gravity. The time in the air is two times the jump, divided by the gravity.",
    ),
    quiz(
      "The hero can jump four blocks far. How wide is a normal gap?",
      "About three blocks",
      ["Exactly four blocks", "Five blocks"],
      "Leave a quarter of the way for people who jump too early or too late.",
    ),
  ),
  task(
    [
      "Show the right way",
      "Lead players with coins and a tower, without any arrow.",
      "Nobody likes to be lost. But signs and arrows make a world feel like a road. Light, form and small rewards lead people without orders.",
      "A fork at which nearly everybody takes the way over the top.",
    ],
    godot(
      "Landmark",
      ["Script", "level.gd", "T"],
      "tutorials/2d/2d_transforms.html",
      [
        [
          "Press F6, and just walk.",
          RUN,
          { see: "You go down, and end at a wall." },
        ],
        [
          "Press M, and look for the right way.",
          KEY,
          { see: "It goes over the platform, but nothing says so." },
        ],
        [
          "Lay a trail of coins over the platform, and put a tower T on top.",
          MAP,
          map("2-s1"),
        ],
        [
          "Press F6, and follow the coins.",
          RUN,
          { see: "The first coin asks for a jump." },
        ],
        [
          "Look at the first coin. It hangs exactly where the jump begins.",
          MAP,
        ],
      ],
      "Show somebody only a picture of the fork, and ask: where would you go? Ask five people.",
      [
        [
          "Coins lie on both ways.",
          "Then they do not tell anything. Put them on the way that you mean, and one present at the end of the other one.",
        ],
        [
          "The tower is there, but nobody notices it.",
          "It has to be larger, brighter or higher than everything around it, and to be seen from the place where people decide.",
        ],
      ],
      "In 3D, it is the same: a light at the end of a corridor, a mountain, or a red door in a gray street.",
    ),
    quiz(
      "What makes a good landmark?",
      "It stands out, and is seen from far away",
      ["It looks like everything around it", "It stands below the ground"],
      "People walk to what is different.",
      1,
    ),
  ),
  task(
    [
      "Draw jumps with coins",
      "Show with coins where a jump begins, how high it goes, and where it ends.",
      "A jump into the unknown is no test of skill, but of luck. A line of coins shows the way through the air.",
      "Two arcs of coins, a high one and a flat one.",
    ],
    godot(
      "Coin arc",
      ["Script", "level.gd", "o"],
      "tutorials/math/vector_math.html",
      [
        [
          "Press F6, and walk over the edge without a jump.",
          RUN,
          { see: "You land in the spikes." },
        ],
        [
          "Draw the first arc: up at the edge, and then down to safe ground.",
          MAP,
          map("2-s2"),
        ],
        [
          "Draw a second one over the next spikes. It is lower and shorter.",
          MAP,
        ],
        [
          "Press F6, and look only at the coins.",
          RUN,
          { see: "You jump at the right moment." },
        ],
        ["Check each arc: can one jump really collect most of it?", MAP],
      ],
      "Take the coins away again, and let somebody play. Then put them back, and let somebody else play. Count the falls.",
      [
        [
          "The arc looks nice, but nobody can fly like this.",
          "Up are at most two and a half blocks, and the way down is as long as the way up. Jump yourself, and place the coins where you were.",
        ],
        [
          "The last coin hangs over the danger.",
          "Then greedy players fall. Do this only on purpose, and never the first time.",
        ],
      ],
    ),
    quiz(
      "What does the first coin of an arc show?",
      "Where the jump begins",
      ["How many lives are left", "Where the level ends"],
      "The first one says when, and the last one says where to.",
    ),
  ),
  task(
    [
      "Tell one idea in four steps",
      "Build a level around spikes: show, repeat, change, finish.",
      "Many dangers in any order feel like noise. One idea that grows feels like a story, and players notice how they get better.",
      "A level with four parts, in which each one builds on the one before.",
    ],
    godot(
      "One idea",
      ["Script", "level.gd", "^"],
      "getting_started/introduction/key_concepts_overview.html",
      [
        [
          "Press F6, and look for the thought behind it.",
          RUN,
          { see: "There is none." },
        ],
        [
          "Draw it anew. First one spike with much room around it, and then pairs.",
          MAP,
          map("3-s1"),
        ],
        [
          "Look at the third part: six spikes are too many for a jump, but there is a platform.",
          MAP,
        ],
        ["Press F6. The last part needs everything that came before.", RUN],
        ["Press M, and find the four parts and the quiet place.", KEY],
      ],
      "Tell the level in one sentence for each part. If two sentences are the same, take one part away.",
      [
        [
          "The first spike comes right after a jump.",
          "Then people die before they have seen it. Show new things on open ground.",
        ],
        [
          "The change is a completely new thing.",
          "It should be the old thing in a new situation. A new thing is an idea for the next level.",
        ],
      ],
      "Storytellers in Japan and China know this form with four parts: beginning, development, turn, and end. Designers of famous jump-and-run games use it, too.",
    ),
    quiz(
      "What is the third step, the change?",
      "The same idea in a new situation",
      ["A new enemy with a new weapon", "A break without any danger"],
      "Players use what they know, but have to think again.",
    ),
  ),
  task(
    [
      "Add a second idea",
      "Bring in a moving platform, and combine it with the spikes.",
      "One idea gets boring some day. Two ideas that meet make many new moments, without a single new part.",
      "A platform over safe ground, then over a gap, and at last over spikes.",
    ],
    godot(
      "Moving platform",
      ["Script", "level.gd", "M"],
      "classes/class_animatablebody2d.html",
      [
        ["Press F6, and then M. Look at the fixed platforms.", KEY],
        [
          "Let a platform move over safe ground, with two coins above it.",
          MAP,
          map("3-s2"),
        ],
        [
          "Replace the other two as well: one over a gap, and one over spikes.",
          MAP,
        ],
        [
          "Press F6. Wait for the platform, ride, and jump off.",
          RUN,
          { see: "The same parts, and new moments." },
        ],
        [
          "Write down the order: alone and safe, alone and dangerous, and together.",
          "On paper",
        ],
      ],
      "Take the first, safe platform away, and let somebody play who does not know it. Watch how often they fall at the gap.",
      [
        [
          "Players jump into the gap before the platform comes.",
          "They did not see it. It has to be visible from the edge, during its whole way.",
        ],
        [
          "Waiting is boring.",
          "One round of the platform should not take more than about four seconds. Or put something to do beside it.",
        ],
      ],
      "The letter M moves two blocks to each side. You find this in builder.gd, if you want to change it.",
    ),
    quiz(
      "Where should players meet a new thing for the first time?",
      "Alone, and on safe ground",
      ["Together with all other things", "Right before the goal"],
      "First understand it, then need it, and then mix it.",
      1,
    ),
  ),
  task(
    [
      "Make room to breathe",
      "Put a quiet place between two hard parts.",
      "Tension without a break makes people tired, and tired people make mistakes and stop. A quiet place also lets them look at the world.",
      "A level that goes hard, quiet, hard.",
    ],
    godot(
      "Quiet place",
      ["Script", "level.gd", "MAP"],
      "tutorials/2d/index.html",
      [
        [
          "Press F6, and feel your shoulders.",
          RUN,
          { see: "Ten jumps without a break." },
        ],
        ["Make the ground in the middle nine blocks wide.", MAP, map("4-s1")],
        ["Put three coins there. They are a thank-you, and no task.", MAP],
        [
          "Press F6, and play it again.",
          RUN,
          { see: "You stop for a moment, all by yourself." },
        ],
        ["Press M, and look at the rhythm.", KEY],
      ],
      "Draw a line below the map: high for hard, and low for quiet. It should go up and down like waves.",
      [
        [
          "The quiet place has an enemy.",
          "Then it is not quiet. Nothing may happen there, not even something small.",
        ],
        [
          "There are too many breaks.",
          "After three seconds of walking, people get bored. One break after about five hard jumps is a good start.",
        ],
      ],
      "Quiet places are the best ones for a view, a joke, or a part of the story. Here, players have their eyes free.",
    ),
    quiz(
      "What belongs into a quiet place?",
      "Coins and a view",
      ["The hardest enemy", "A moving platform over spikes"],
      "Here, people breathe, and look at what comes next.",
    ),
  ),
  task(
    [
      "Set checkpoints",
      "Decide how much a mistake costs.",
      "To repeat a part that you can already do is the most common reason to stop playing. A checkpoint says: this is done.",
      "Two flags, one in the quiet place, and one before the goal.",
    ],
    godot(
      "Checkpoint",
      ["Script", "level.gd", "C"],
      "tutorials/physics/using_area_2d.html",
      [
        [
          "Press F6, and fall near the end.",
          RUN,
          { see: "Everything from the start again." },
        ],
        [
          "Put a C into the quiet place, and one behind the last gap.",
          MAP,
          map("4-s2"),
        ],
        ["Look at the place: not at an edge, and before the hard part.", MAP],
        [
          "Press F6, and fall after the flag.",
          RUN,
          { see: "You go on from the flag." },
        ],
        [
          "Count the seconds until you are back where you fell. Ten are fine.",
          "On paper",
        ],
      ],
      "Take one flag away, and play five rounds. Then put it back, and play five more. Which rounds did you give up?",
      [
        [
          "The flag stands directly before a jump that people miss.",
          "Leave three blocks of ground, so that they can look before they go.",
        ],
        [
          "There is a flag after every jump.",
          "Then nothing is at stake any more. One for each part is enough.",
        ],
      ],
      "We let a small program play this level eight times, with small mistakes like a person makes. In a round with two falls, it needed 33 seconds without the flags, and 21 with them.",
    ),
    quiz(
      "Where is the best place for a checkpoint?",
      "In the quiet place before a hard part",
      ["In the air over a gap", "In the middle of the hard part"],
      "What you did stays done, and the next try begins with a calm look.",
      1,
    ),
  ),
  task(
    [
      "Hide a secret",
      "Build a hidden room, and give a small hint.",
      "Some people run to the goal, and some look into every corner. Secrets are for the second ones, and they tell their friends about it.",
      "Five coins behind a wall that you can walk through.",
    ],
    godot(
      "Secret wall",
      ["Script", "level.gd", "?"],
      "classes/class_canvasitem.html#class-canvasitem-property-modulate",
      [
        ["Press F6. The large block is only in the way.", RUN],
        [
          "Make it hollow, put five coins inside, and close it with question marks.",
          MAP,
          map("5-s1"),
        ],
        [
          "Look at the hints: a platform without a use, and one coin before the wall.",
          MAP,
        ],
        [
          "Press F6, jump to the coin, and go on.",
          RUN,
          { see: "The wall fades, and there is a room." },
        ],
        ["Check that the goal can be reached without the secret.", RUN],
      ],
      "Let three people play. If all find it, the hint is too loud. If nobody does, it is too quiet. One of three is good.",
      [
        [
          "Nobody ever finds it.",
          "A secret without a hint is only luck. Break a pattern: one other stone, one coin too much, one platform without a reason.",
        ],
        [
          "After the first one, people push against every wall.",
          "Use the same kind of hint each time. Then they learn to read it.",
        ],
      ],
    ),
    quiz(
      "What does a good secret need?",
      "A small hint",
      ["A long text that explains it", "A key that is needed for the goal"],
      "Players want to say: I found it. And not: I had luck.",
    ),
  ),
  task(
    [
      "Open a shortcut",
      "Build a door that players open from the other side.",
      "A way back that opens turns a line into a place. Players suddenly understand how everything hangs together.",
      "A tunnel below the roof that saves the whole climb.",
    ],
    godot(
      "Door and switch",
      ["Script", "level.gd", "D"],
      "tutorials/scripting/groups.html",
      [
        [
          "Press F6, climb over the roof, and fall behind it.",
          RUN,
          { see: "The whole climb again." },
        ],
        [
          "Replace the wall at the tunnel by a door D, and put a switch K behind the roof.",
          MAP,
          map("5-s2"),
        ],
        [
          "Look at the order: first players see the door, and later they open it.",
          MAP,
        ],
        [
          "Press F6, touch the switch, and fall.",
          RUN,
          { see: "The way back goes through the tunnel." },
        ],
        [
          "Compare it with a checkpoint. When would you take which one?",
          "On paper",
        ],
      ],
      "Draw the level as a circle on paper. Every way should lead to a place that you know, or to the goal.",
      [
        [
          "Players do not notice that the door is open.",
          "Show it: a sound, a light, or a camera that looks there for a second.",
        ],
        [
          "The door can be opened at once.",
          "Then nobody uses the other way. The switch has to lie behind it.",
        ],
      ],
    ),
    quiz(
      "Why do you show the closed door first?",
      "Players wonder, and remember it",
      ["Doors are cheap to draw", "So that they stop there"],
      "A question at the beginning makes the answer later much better.",
    ),
  ),
  task(
    [
      "Give each enemy a job",
      "Place few enemies, each with a reason.",
      "Enemies are not decoration. Each one should ask for something: look, dare, or show what you can.",
      "Four slimes that teach, tempt and test.",
    ],
    godot(
      "Enemy",
      ["Script", "level.gd", "E"],
      "tutorials/physics/using_area_2d.html",
      [
        [
          "Press F6, and jump over all five.",
          RUN,
          { see: "After the second one, you do not think any more." },
        ],
        [
          "Leave the first one alone on open ground. It shows how it moves.",
          MAP,
          map("6-s1"),
        ],
        ["Let the second one guard coins above the way.", MAP],
        ["Press F6. Try both: past the coins, and up to them.", RUN],
        ["Say for each enemy what would be missing without it.", "On paper"],
      ],
      "Take one enemy away, and play. If you do not miss it, it was too much.",
      [
        [
          "An enemy stands where the hero lands.",
          "Nobody can see it in time. Let players see an enemy at least a second before they reach it.",
        ],
        [
          "Everybody runs past the enemies.",
          "Let some of them guard something, or stand in a narrow place.",
        ],
      ],
    ),
    quiz(
      "What is the job of the first enemy in a level?",
      "To show how it moves",
      ["To stop most of the players", "To fill an empty place"],
      "Alone and on open ground, players learn it without a loss.",
      1,
    ),
  ),
  task(
    [
      "Let the ground work with the enemy",
      "Use one kind of enemy in three different places.",
      "A new enemy costs days: pictures, movement, sound. A new place for an old one costs a minute.",
      "The same slime on open ground, on an island, and as a pair.",
    ],
    godot(
      "Enemy and ground",
      ["Script", "level.gd", "E"],
      "tutorials/physics/collision_shapes_2d.html",
      [
        ["Press F6.", RUN, { see: "Three times the same moment." }],
        [
          "Put the second one onto a small island between two gaps.",
          MAP,
          map("6-s2"),
        ],
        [
          "Let two others walk at different distances. Then one jump is not enough.",
          MAP,
        ],
        ["Press F6.", RUN, { see: "One enemy, and three questions." }],
        ["Find two more places for the same slime.", "On paper"],
      ],
      "Write down in one word what each place asks: wait, aim, or hurry. No word should come twice in a row.",
      [
        [
          "The island is so small that you always land on the slime.",
          "Leave room for a landing beside it. Three blocks are enough here.",
        ],
        [
          "The enemy falls into a gap or stands still.",
          "It turns around at an edge. It needs at least two blocks to walk.",
        ],
      ],
    ),
    quiz(
      "What is the cheapest way to a new challenge?",
      "A known enemy in a new place",
      ["A new enemy with new pictures", "More enemies in the same place"],
      "The place changes what the same enemy means.",
    ),
  ),
  task(
    [
      "Find the place where people fall",
      "Let the level draw a red circle for each fall.",
      "People remember their last mistake, and not where most of them happened. A map of all falls cannot forget.",
      "A map in which the worst place is dark red.",
    ],
    godot(
      "Heat map",
      ["Script", "level.gd", "_draw"],
      "tutorials/2d/custom_drawing_in_2d.html",
      [
        [
          "Add a list that stays when the level begins again.",
          LEVEL,
          code("7-s1", "static var places"),
        ],
        [
          "Connect the signal fell, and remember each place.",
          LEVEL + " ▸ _on_fell",
          code("7-s1", "fell.connect", "queue_redraw"),
        ],
        [
          "Draw a circle for each of them.",
          LEVEL + " ▸ _draw",
          code("7-s1", "func _draw", "draw_circle"),
        ],
        [
          "Press F6, and let several people play. Press R after each round.",
          RUN,
        ],
        [
          "Press M, and look for the darkest place.",
          KEY,
          { see: "Most falls happen at the same gap." },
        ],
      ],
      "Guess before you look: where is the darkest place? Write it down, and compare.",
      [
        [
          "The circles disappear after R.",
          "The list has to be static, or it is empty in each new round.",
        ],
        [
          "Only you have played.",
          "Then you see your own mistakes. Three other people already show the pattern.",
        ],
      ],
      "In the video, a small program plays. It jumps a little early or late by chance, like people do. For your own level, real people are better.",
    ),
    quiz(
      "One place on the map is dark red. What does it tell you?",
      "Many players fall there",
      ["The level is finished there", "Nobody has ever been there"],
      "Begin your work at this place, and not where you feel like it.",
    ),
  ),
  task(
    [
      "Repair the worst place",
      "Change only one thing, and compare with the same test.",
      "Who changes everything at once never learns what helped. One change and one test are slow, but every step is safe.",
      "Two gaps that are one block smaller, and far fewer falls.",
    ],
    godot(
      "Compare",
      ["Script", "level.gd", "MAP"],
      "tutorials/2d/custom_drawing_in_2d.html",
      [
        [
          "Look at the dark place. The gap is four blocks wide, the longest jump there is.",
          MAP,
        ],
        [
          "Make both gaps three blocks wide, and the island longer. Change nothing else.",
          MAP,
          map("7-s2"),
        ],
        ["Press F6, and test in the same way as before.", RUN],
        [
          "Press M, and compare.",
          KEY,
          { see: "Hardly any circles at the old place." },
        ],
        [
          "Write down both numbers of falls, and look for the next place.",
          "On paper",
        ],
      ],
      "Ask yourself: is it still interesting? A level without any fall may be too easy. A few red circles belong to it.",
      [
        [
          "You make the whole level easier.",
          "Only one place was unfair. The others were fine.",
        ],
        [
          "After the change, you test it only yourself.",
          "Use the same kind of test and the same number of rounds. Otherwise, you compare two different things.",
        ],
      ],
      "Our small program played eight rounds of 38 seconds with each version. Before the change, it finished five of them, with 42 falls in all. After it, it finished all eight, with 6 falls.",
    ),
    quiz(
      "Why do you change only one place before the next test?",
      "So you know what helped",
      ["Because Godot allows only one", "So the test takes longer"],
      "With three changes at once, one could help, and another one could hurt.",
      1,
    ),
  ),
  task(
    [
      "Dress the level",
      "Put grass, a sky and hills on the finished shapes.",
      "Now you know that the level works. Pictures give it a mood, and they have to help players to see where they can stand.",
      "The same level in color, with exactly the same jumps.",
    ],
    godot(
      "Color",
      ["Inspector", "ColorRect", "Color"],
      "tutorials/2d/2d_parallax.html",
      [
        ["Press F6, and play the gray level once more.", RUN],
        [
          "Switch on dressed before the level is built.",
          LEVEL + " ▸ _ready",
          code("8-s1", "dressed = true"),
        ],
        [
          "Select Sky, and give it a friendly blue, such as a8d9f7.",
          "Inspector ▸ Color",
        ],
        [
          "Add a Sprite2D below Back, name it Hills, and drag hills.svg onto its Texture. Put it at 480 and 390.",
          "Inspector ▸ Texture",
        ],
        [
          "Press F6. Look at the difference between ground and background.",
          RUN,
          { see: "The ground is strong, and the hills are pale." },
        ],
      ],
      "Look at the picture from far away, or make it gray. You should still see at once where you can stand.",
      [
        [
          "Players try to jump onto the hills.",
          "The background looks like ground. Make it paler, softer, and without a hard edge.",
        ],
        [
          "After dressing it, a jump does not work any more.",
          "Somebody changed the shapes. Pictures may be larger than the block, but the block stays.",
        ],
      ],
    ),
    quiz(
      "How should the background look?",
      "Paler and softer than the ground",
      ["Stronger than everything else", "Exactly like the ground"],
      "What you can stand on has to be seen first.",
    ),
  ),
  task(
    [
      "Build a finale",
      "End the level with everything that players have learned.",
      "People remember the strongest moment, and the end. A level that just stops loses both.",
      "A complete level with a climb to a tower at its end.",
    ],
    godot(
      "Finale",
      ["Script", "level.gd", "G"],
      "getting_started/first_2d_game/07.finishing-up.html",
      [
        ["Press F6, and then M. How does the level end now?", KEY],
        [
          "Add a checkpoint with a quiet place, the platform over spikes, and an enemy on an island.",
          MAP,
          map("8-s2"),
        ],
        [
          "Look at the last part: is there anything that players do not know yet? There should not be.",
          MAP,
        ],
        [
          "Press F6, and play the whole level up to the tower.",
          RUN,
          { see: "Done! With your seconds, falls and coins." },
        ],
        [
          "Press R, and show it to somebody. Say nothing, and write down where they fall.",
          RUN,
        ],
      ],
      "Ask your testers two days later what they remember. If it is the finale, it worked.",
      [
        [
          "The finale brings a new kind of danger.",
          "Then it is a lesson, and not an exam. Move it to the beginning of the next level.",
        ],
        [
          "The checkpoint is far away from the finale.",
          "The hardest part needs the shortest way back.",
        ],
      ],
      "Now throw the first level away, and make another one. Your third level will be better than any repair of the first one.",
    ),
    quiz(
      "What belongs into a finale?",
      "Everything that was learned, together",
      ["A completely new danger", "A long quiet walk"],
      "Players show what they can. That feels better than any reward.",
      1,
    ),
  ),
];

export default Object.fromEntries(
  Array.from({ length: tasks.length / 2 }, (_, i) => [
    `level-design-101-${i + 1}`,
    { ...tasks[i * 2], second: tasks[i * 2 + 1] },
  ]),
);
