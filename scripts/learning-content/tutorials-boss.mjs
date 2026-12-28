// Tutorials: Boss Battle Design. Shorthand is documented in common.mjs, and `second` is the
// other task of a lesson. Every step was done in Godot 4.8 on 28 December 2026 and filmed
// (scripts/videos/godot). The videos show the same steps in the same order.
import * as c from "./boss.mjs";

const D = "https://docs.godotengine.org/en/stable/";
const RUN = "Run bar ▸ Run Current Scene (F6)";
const script = (name, more) => `Script ▸ ${name}${more ? " ▸ " + more : ""}`;
const key = (name) => "Game window ▸ key " + name;
const OUT = "Bottom panel ▸ Output";
const pre = [
  "Godot 4.3 or newer, with the project of this task. You can download it above the steps",
  "You can change a script and run a scene. Loops and arrays help, for example from GDScript for Beginners",
];
/** Lines of a finished script, from one text to another one, below the line `after`. */
const code = (task, name, first, last, after = "") => {
  const rows = c.projects[task].end[name].trimEnd().split("\n");
  const top = rows.findIndex((row) => row.includes(after));
  const a = rows.findIndex((row, n) => n >= top && row.includes(first));
  const b = last
    ? rows.findIndex((row, n) => n >= a && row.includes(last))
    : rows.length - 1;
  if (a < 0 || b < 0)
    throw Error(`${task}: not in ${name}: ${first} … ${last}`);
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
const BASICS = "tutorials/scripting/gdscript/gdscript_basics.html";
const RECT = "classes/class_rect2.html";

const tasks = [
  task(
    [
      "Warn before the blow",
      "Let the boss raise its arms for 0.8 seconds before it strikes.",
      "A hard attack is fair when everybody could see it coming. People blame themselves for a missed warning, and the game for a missing one.",
      "A golem that raises its arms, waits, and only then strikes.",
    ],
    godot(
      "Warning",
      ["Script", "fight.gd", "begin"],
      BASICS + "#match",
      [
        [
          "Press F6, and try to escape from the fist.",
          key("Left"),
          { see: "It strikes without a sign. You lose all hearts." },
        ],
        [
          "Open fight.gd, and look at next. A warning would lead to the blow, but nobody ever begins one.",
          script("fight.gd", "next"),
        ],
        [
          "In begin, do not strike at once. Warn first, for as long as WARN says.",
          script("fight.gd", "begin"),
          code("1-s1", "fight.gd", '	doing = "warn"', "	left = WARN"),
        ],
        [
          "Press F6, and watch the arms.",
          RUN,
          {
            see: "The arms go up, the eyes become red, and then the fist comes.",
          },
        ],
      ],
      "Set WARN to 0.2, and try again. A person needs about a quarter of a second only to understand a sign.",
      [
        [
          "The golem stands there with its arms up, and never strikes.",
          "left has to be set. When it runs out, next begins the blow.",
        ],
        [
          "The warning is there, but nobody looks at it.",
          "Change the whole shape, and not only a color. Raised arms can be seen from the corner of the eye.",
        ],
      ],
    ),
    quiz(
      "Why is a warning important, although it makes the fight easier?",
      "Without it, players cannot learn from a mistake",
      ["It makes the fight longer", "The boss needs a rest"],
      "Who saw the sign and reacted too late knows what to do better.",
      1,
    ),
  ),
  task(
    [
      "Show the place, too",
      "Choose the place of the blow when the warning begins, and mark it.",
      "A warning says when. A mark on the ground says where. Only both together tell people what to do.",
      "A red area that stays where it is, so that you can walk out of it.",
    ],
    godot(
      "Danger zone",
      ["Script", "fight.gd", "aim"],
      RECT,
      [
        [
          "Press F6, and run away when the arms go up.",
          key("Left"),
          { see: "The fist hits you anyway, wherever you are." },
        ],
        [
          "Look at blow. It aims at the last moment, when you cannot do anything any more.",
          script("fight.gd", "blow"),
        ],
        [
          "Aim in begin, together with the warning.",
          script("fight.gd", "begin"),
          code("1-s2", "fight.gd", "	aim()", "	aim()", "func begin"),
        ],
        [
          "Delete aim in blow. From now on, the place does not change.",
          script("fight.gd", "blow"),
          code("1-s2", "fight.gd", "func blow", "	left = STRIKE"),
        ],
        [
          "Press F6, and walk out of the red area.",
          key("Right"),
          { see: "The fist hits only the ground." },
        ],
      ],
      "Stay beside the red area. The fist lands next to you, and you feel strong. That feeling is what a boss is for.",
      [
        [
          "The area is red, but the fist lands somewhere else.",
          "aim is still called in blow, and chooses a new place.",
        ],
        [
          "People run far away, and never come back.",
          "Make the area smaller. The best place should be one step beside the danger.",
        ],
      ],
    ),
    quiz(
      "When should the boss choose the place of its blow?",
      "At the beginning of the warning",
      ["At the moment of the blow", "After the blow"],
      "Then the player has the whole warning to leave it.",
      2,
    ),
  ),
  task(
    [
      "A health bar with a memory",
      "Take health from the boss, and show with a second bar how much it was.",
      "A boss has a lot of health. Without a bar, people do not know whether their sword does anything at all.",
      "A red bar that jumps, and a yellow one that follows slowly.",
    ],
    godot(
      "Health bar",
      ["Script", "main.gd", "refresh"],
      "classes/class_progressbar.html",
      [
        [
          "Press F6, go to the golem, and press Space.",
          key("Space"),
          { see: "The sword moves, but the bar does not." },
        ],
        [
          "In strike, a blow counts when the hero is near enough.",
          script("fight.gd", "strike"),
          code("2-s1", "fight.gd", "	if x < REACH", "	health -= 10"),
        ],
        [
          "In main.gd, show the health at once in the red bar.",
          script("main.gd", "refresh"),
          code("2-s1", "main.gd", "func refresh", "$Screen/Health.value"),
        ],
        [
          "Let the yellow bar behind it follow slowly.",
          script("main.gd", "refresh"),
          code(
            "2-s1",
            "main.gd",
            "	$Screen/Late.value = move_toward",
            "	$Screen/Late.value = move_toward",
          ),
        ],
        [
          "Press F6, and strike four times.",
          key("Space"),
          { see: "A yellow piece shows what these four blows were worth." },
        ],
      ],
      "Take the yellow bar away for a moment. The same four blows feel weaker.",
      [
        [
          "The boss loses health from far away.",
          "The question for REACH is missing.",
        ],
        [
          "The yellow bar goes down at the same time.",
          "move_toward needs a small step. 60.0 * delta means 60 points in one second.",
        ],
      ],
    ),
    quiz(
      "What does the slow yellow bar show?",
      "How much the last blows were worth",
      ["The health of the hero", "How long the fight will take"],
      "The eye sees the piece that is missing, and not only a new length.",
      3,
    ),
  ),
  task(
    [
      "An opening to strike",
      "Let blows count only while the golem is tired.",
      "Now the fight has a rhythm: watch, dodge, strike. Each blow of the boss is also a promise that your turn comes next.",
      "Blows that bounce off, and a crystal that shines when they do not.",
    ],
    godot(
      "Opening",
      ["Script", "fight.gd", "is_open"],
      BASICS,
      [
        [
          "Press F6, stand beside the golem, and press Space without end.",
          key("Space"),
          { see: "You win in a few seconds, without looking at anything." },
        ],
        [
          "In is_open, say when the golem can be hurt.",
          script("fight.gd", "is_open"),
          code("2-s2", "fight.gd", "func is_open", "	return"),
        ],
        [
          "In strike, let all other blows bounce off.",
          script("fight.gd", "strike"),
          code("2-s2", "fight.gd", "	if not is_open", "		return"),
        ],
        [
          "Press F6, and strike while its arms are up.",
          key("Space"),
          { see: "A blue shield. The bar does not move." },
        ],
        [
          "Dodge the fist, and strike when the golem hangs down and its crystal is green.",
          key("Space"),
          { see: "Three or four blows, and then it wakes up again." },
        ],
      ],
      "Count your blows in one opening. If you are greedy and try one more, the next fist gets you.",
      [
        [
          "Nothing counts any more.",
          'is_open has to compare with "rest", in the same letters as in tire.',
        ],
        [
          "Players do not notice that they can strike now.",
          "Show it as clearly as the danger. Here, the whole body sinks down, and the crystal changes its color.",
        ],
      ],
    ),
    quiz(
      "What makes an opening exciting?",
      "It is short, so you have to decide how much you risk",
      ["It lasts until you win", "Nobody knows when it comes"],
      "One more blow, or away? This question is the heart of the fight.",
      2,
    ),
  ),
  task(
    [
      "A second attack with another answer",
      "Add a wave of spikes that you have to jump over.",
      "Three attacks with the same answer are one attack. A new one is only worth it when players have to do something else.",
      "A fist to walk away from, and a wave to jump over.",
    ],
    godot(
      "Second attack",
      ["Script", "attacks.gd", "ALL"],
      "classes/class_dictionary.html",
      [
        [
          "Press F6, and dodge a few times.",
          key("Left"),
          { see: "Always the same: one step to the side." },
        ],
        [
          "In attacks.gd, give the wave its times.",
          script("attacks.gd", "ALL"),
          code("3-s1", "attacks.gd", '"wave"', '"wave"'),
        ],
        [
          "In aim, tell where it hits: everywhere, but only 45 pixels high.",
          script("fight.gd", "aim"),
          code("3-s1", "fight.gd", '		"wave":', "zones ="),
        ],
        [
          "Press F6. Look at the shape of the red area, and walk or jump.",
          key("Up"),
          { see: "A column: walk. A strip on the ground: jump." },
        ],
      ],
      "Write one word for the answer beside each attack: walk, jump. If two attacks have the same word, change one of them.",
      [
        [
          "The jump comes too late every time.",
          "The spikes stay for 0.2 seconds, and the jump lasts 0.7. Jump shortly before they come.",
        ],
        [
          "The game stops with an error in begin.",
          "The name in attacks.gd and the one in aim have to be the same.",
        ],
      ],
    ),
    quiz(
      "When is a new attack worth the work?",
      "When it needs another answer from the player",
      ["When it has a new color", "When it takes more hearts"],
      "What players do makes the fight, and not what they see.",
      3,
    ),
  ),
  task(
    [
      "Always leave a gap",
      "Let rocks fall in columns, with a safe place between them.",
      "Chance does not know what is fair. Sometimes it leaves no place to stand, and then the best player loses, too.",
      "Rocks that fall somewhere else each time, and always with gaps.",
    ],
    godot(
      "Gaps",
      ["Script", "fight.gd", "aim"],
      "tutorials/math/random_number_generation.html",
      [
        [
          "Press F6, and wait for the rocks.",
          RUN,
          {
            see: "Some areas lie on top of each other. The gaps are of any size.",
          },
        ],
        [
          "In aim, let chance decide only where the first column stands.",
          script("fight.gd", "aim"),
          code("3-s2", "fight.gd", "			var first", "			var first"),
        ],
        [
          "Put a column every 240 pixels. Each is 150 wide, so 90 are left for the hero.",
          script("fight.gd", "aim"),
          code("3-s2", "fight.gd", "			for i in 5", "zones.append"),
        ],
        [
          "Press F6, and look for the nearest gap.",
          key("Left"),
          { see: "Another place each time, but always the same gaps." },
        ],
      ],
      "The hero is 36 pixels wide. Make the gap 50 wide, and then 200. When does it become exciting, and when boring?",
      [
        [
          "There is no gap at the left edge.",
          "first may be too large. The columns have to begin left of the picture.",
        ],
        [
          "People stand in the gap and are hit anyway.",
          "The picture of the rock is smaller or larger than its area. What you see has to be what hits.",
        ],
      ],
    ),
    quiz(
      "What may chance decide in a fair attack?",
      "Where the gaps are, but not whether there are any",
      ["Whether players have a chance", "How wide the hero is"],
      "The rule stays the same, and only the place is new.",
      1,
    ),
  ),
  task(
    [
      "A pattern that can be learned",
      "Replace chance by a fixed order of attacks.",
      "In the third try, players know what comes next. That is not boring. It is the moment in which they become better than the boss.",
      "Fist, fist, wave, rocks, and then from the beginning.",
    ],
    godot(
      "Pattern",
      ["Script", "attacks.gd", "PATTERN"],
      "classes/class_array.html",
      [
        [
          "Press F6, and try to guess the next attack.",
          RUN,
          { see: "Impossible. Chance chooses each one." },
        ],
        [
          "In attacks.gd, write the order. Two fists teach the easiest answer first.",
          script("attacks.gd"),
          code("4-s1", "attacks.gd", "const PATTERN", "const PATTERN"),
        ],
        [
          "In choose, take one after the other. The % sign begins again at the end.",
          script("fight.gd", "choose"),
          code("4-s1", "fight.gd", "	var pattern", "	return pattern"),
        ],
        [
          "Press F6, and say the next attack aloud before it comes.",
          RUN,
          { see: "Fist, fist, wave, rocks, fist, fist …" },
        ],
      ],
      "Tap the pattern on the table like a drum. If it has a rhythm, people will remember it.",
      [
        [
          "The same attack comes all the time.",
          "turn does not grow. The line turn += 1 is missing.",
        ],
        [
          "The fight is boring after two rounds.",
          "Do not go back to chance. The next lessons give the pattern a surprise and a second half.",
        ],
      ],
    ),
    quiz(
      "Why do many famous bosses have a fixed pattern?",
      "Players can learn it, and see how they improve",
      ["Chance is too hard to program", "So that the fight takes longer"],
      "At first you react, then you know, and then you play with the boss.",
      2,
    ),
  ),
  task(
    [
      "Answer what the player does",
      "Throw a spear at players who stay far away for three seconds.",
      "There is always a safe corner, and people find it. Do not close it with a wall. Give them a reason to leave.",
      "A boss that lets you rest for a moment, and then brings you back.",
    ],
    godot(
      "Answer to the player",
      ["Script", "fight.gd", "choose"],
      BASICS,
      [
        [
          "Press F6, and stay at the left edge.",
          key("Left"),
          { see: "You can stand there for hours. Nobody wins." },
        ],
        [
          "In step, count how long the hero is far away. Near the boss, the time goes back to 0.",
          script("fight.gd", "step"),
          code("4-s2", "fight.gd", "	away = away", "	away = away"),
        ],
        [
          "In choose, throw the spear after three seconds. It comes before the pattern.",
          script("fight.gd", "choose"),
          code("4-s2", "fight.gd", "	if away > 3.0", '		return "spear"'),
        ],
        [
          "Press F6, and stay at the left edge again.",
          RUN,
          {
            see: "The whole left side becomes red, and the only safe place is near the boss.",
          },
        ],
        [
          "Run to the golem.",
          key("Right"),
          { see: "You are safe, and in the right place to strike." },
        ],
      ],
      "The spear has the longest warning of all, because the way is long. In lesson 6, a program works out whether it is long enough.",
      [
        [
          "The spear comes although I am near the boss.",
          "away has to go back to 0.0 as soon as x is larger than FAR.",
        ],
        [
          "After the spear, the pattern has moved on.",
          "Leave choose with return before turn grows, as in the code.",
        ],
      ],
    ),
    quiz(
      "Players hide in a corner. What does a good boss do?",
      "It makes the corner dangerous for a moment",
      ["It gets its health back", "It ends the fight"],
      "The answer leads them back to where the fight is fun.",
      3,
    ),
  ),
  task(
    [
      "A second phase",
      "Give the golem a new pattern and shorter warnings at half of its health.",
      "Just when players know everything, the boss changes the rules a little. All attacks are known, but the order and the speed are new.",
      "A boss with two phases, both written as data.",
    ],
    godot(
      "Phases",
      ["Script", "attacks.gd", "PHASES"],
      BASICS + "#dictionary",
      [
        [
          "In attacks.gd, replace PATTERN by two phases. In the second one, warnings last only 0.6 of their time.",
          script("attacks.gd"),
          code("5-s1", "attacks.gd", "const PHASES", "]", "const PHASES"),
        ],
        [
          "In phase, look at the health.",
          script("fight.gd", "phase"),
          code("5-s1", "fight.gd", "func phase", "	return Attacks"),
        ],
        [
          "In choose, take the pattern from the phase.",
          script("fight.gd", "choose"),
          code("5-s1", "fight.gd", "	var pattern", "	var pattern"),
        ],
        [
          "In begin, make the warning shorter.",
          script("fight.gd", "begin"),
          code("5-s1", "fight.gd", "	left = Attacks.ALL[name].warn", "quick"),
        ],
        [
          "Press F6, and fight until the bar is half empty.",
          key("Space"),
          { see: "The golem becomes red, and its arms go up faster." },
        ],
      ],
      "Write a third phase as one more line, with only one attack. Now phase needs one more question.",
      [
        [
          "fight.gd shows a red line after the first step.",
          "It still asks for PATTERN, which is gone. The third step repairs it.",
        ],
        [
          "The second phase begins at once.",
          "The numbers 1 and 0 are the wrong way round, or FULL is compared without * 0.5.",
        ],
        [
          "The second phase feels unfair.",
          "Good that you notice it. Some warnings are really too short. In the next lesson, you prove it.",
        ],
      ],
    ),
    quiz(
      "What should be new in the second phase?",
      "The order and the speed of attacks that players know",
      [
        "Everything, so that all knowledge is lost",
        "Only the name of the boss",
      ],
      "Knowledge from the first phase must be worth something.",
      1,
    ),
  ),
  task(
    [
      "Show that something changes",
      "Let the golem roar between the phases, and give everybody a breath.",
      "Half of the boss is done! Celebrate this moment. And who does not notice the change thinks that the rules are broken.",
      "A break of 1.6 seconds with a roar, in which nobody can be hurt.",
    ],
    godot(
      "Roar",
      ["Script", "fight.gd", "roar"],
      BASICS,
      [
        [
          "Press F6, and strike until half of the bar is gone.",
          key("Space"),
          { see: "The phase changes in the middle of your blows." },
        ],
        [
          "In roar, stop everything: no areas, a break, and the new pattern from its beginning.",
          script("fight.gd", "roar"),
          code(
            "5-s2",
            "fight.gd",
            '	doing = "roar"',
            "	zones.clear()",
            "func roar",
          ),
        ],
        [
          "In strike, compare the phase before and after the blow.",
          script("fight.gd", "strike"),
          code("5-s2", "fight.gd", "	var before", "		roar()"),
        ],
        [
          "In next, go on after the roar as after a rest.",
          script("fight.gd", "next"),
          code("5-s2", "fight.gd", '		"rest", "roar"', "			begin"),
        ],
        [
          "Press F6, and strike until half of the bar is gone again.",
          key("Space"),
          { see: "“Now I am angry!”, and then the golem begins with a wave." },
        ],
      ],
      "Close your eyes for a moment, and open them after the change. Can you tell in which phase you are? The color has to say it.",
      [
        [
          "The golem roars at every blow.",
          "before has to be read before health changes.",
        ],
        [
          "After the roar, the golem stands still.",
          'next does not know "roar". Add it beside "rest".',
        ],
      ],
    ),
    quiz(
      "Why does nothing hurt during the roar?",
      "Players should look at the change, and not at their feet",
      ["The golem is asleep", "It saves computing time"],
      "It is a reward, a rest and a warning at the same time.",
      2,
    ),
  ),
  task(
    [
      "Safe for a moment after a hit",
      "Make the hero safe for one second after each hit.",
      "One mistake should cost one heart. Without a safe time, a rock takes a heart in each picture, and that is sixty in a second.",
      "A blinking hero who loses one heart, and has time to get away.",
    ],
    godot(
      "Safe time",
      ["Script", "fight.gd", "hurt"],
      BASICS,
      [
        [
          "Press F6, and let the fist hit you. Watch it closely.",
          RUN,
          {
            see: "The fist vanishes when it touches you. A trick, so that it hits only once.",
          },
        ],
        [
          "In hurt, do not remove the area. Remember for how long the hero is safe.",
          script("fight.gd", "hurt"),
          code("6-s1", "fight.gd", "	safe = SAFE", "	safe = SAFE"),
        ],
        [
          "In step, let this time run out.",
          script("fight.gd", "step"),
          code("6-s1", "fight.gd", "	safe -= STEP", "	safe -= STEP"),
        ],
        [
          "In touch, nothing happens while the hero is safe.",
          script("fight.gd", "touch"),
          code("6-s1", "fight.gd", "	if safe > 0.0", "		return"),
        ],
        [
          "Press F6, and let the fist hit you again.",
          RUN,
          { see: "The fist stays, one heart is gone, and the hero blinks." },
        ],
      ],
      "Set SAFE to 5. Now people run through all attacks on purpose. One second is long enough to escape, and too short to cheat.",
      [
        [
          "All hearts are gone after one hit.",
          "The question in touch is missing, so every picture counts.",
        ],
        [
          "The hero can never be hurt again.",
          "safe has to become smaller in step.",
        ],
      ],
    ),
    quiz(
      "Why does the hero blink after a hit?",
      "To show that nothing can hurt it right now",
      ["Because the picture is broken", "To make it harder to see"],
      "A rule that nobody can see feels like a mistake of the game.",
      3,
    ),
  ),
  task(
    [
      "Prove that it is fair",
      "Let a program look for places from which nobody can escape, and repair the attacks.",
      "Your own feeling is wrong here, because you know what comes. The program tries all ways out from 67 places in a moment.",
      "A table with zeros: from everywhere, there is a way out.",
    ],
    godot(
      "Fair or not",
      ["Script", "check.gd", "can_escape"],
      RECT,
      [
        [
          "Look at works in check.gd. It plays one attack of the second phase, and moves only after a quarter of a second, like a person.",
          script("check.gd", "works"),
        ],
        [
          "In can_escape, try everything: stand still, jump, and walk to both sides, shorter and longer.",
          script("check.gd", "can_escape"),
          code("6-s2", "check.gd", "func can_escape", "	return false"),
        ],
        [
          "Press F6, and press C. Stop, and read the table.",
          OUT,
          { see: "fist: no way out from 67 of 67 places." },
        ],
        [
          "Give each attack a shortest warning in attacks.gd.",
          script("attacks.gd", "ALL"),
          code("6-s2", "attacks.gd", '	"fist"', '	"spear"'),
        ],
        [
          "In begin, never warn for less than that.",
          script("fight.gd", "begin"),
          code("6-s2", "fight.gd", "	left = maxf", "	left = maxf"),
        ],
        [
          "Press F6, and press C again.",
          OUT,
          { see: "Zero for all four attacks." },
        ],
      ],
      "Set the least time of the rain to 0.65. Three places are left, and all of them are in a corner. There, you can walk only to one side.",
      [
        [
          "The program finds no way out for the wave.",
          "The jump is missing. Its answer is works(attack, x, 0, 0, true).",
        ],
        [
          "The table says 0, but testers still lose at this attack.",
          "Possible is not the same as easy. Zero means only that nobody can blame the game.",
        ],
      ],
      "A person needs about 0.25 seconds to react to a sign that is expected, and longer to a surprise. The check uses 0.25, so your numbers are the lowest limit, and not a good usual value.",
    ),
    quiz(
      "The fist warns for 0.48 seconds in the second phase. Why is that impossible, and not only hard?",
      "After the reaction, there is not enough time to walk out of the area",
      ["The golem cheats", "Nobody can see red"],
      "0.23 seconds are left, and the way out needs 0.36.",
      1,
    ),
  ),
  task(
    [
      "Blows with weight",
      "Stop the picture for a moment at each hit, and shake it.",
      "The rules are finished, but the sword feels like paper. Two tiny effects change that, without one new rule.",
      "A stop of 0.06 seconds for your blows, and a longer one for those of the golem.",
    ],
    godot(
      "Hit stop and shake",
      ["Script", "main.gd", "_on_happened"],
      "classes/class_@globalscope.html#class-globalscope-method-randf-range",
      [
        [
          "Press F6, and strike in the opening.",
          key("Space"),
          { see: "The bar becomes shorter, but you do not feel anything." },
        ],
        [
          "fight.gd sends a word whenever something happens. In _on_happened, choose a stop and a shake for it.",
          script("main.gd", "_on_happened"),
          code("7-s1", "main.gd", "func _on_happened", "		shake = 14.0"),
        ],
        [
          "At the top of _physics_process, move the picture by chance, less and less.",
          script("main.gd", "_physics_process"),
          code("7-s1", "main.gd", "	shake = move_toward", "	$View.position"),
        ],
        [
          "Below it, let the fight wait while still runs.",
          script("main.gd", "_physics_process"),
          code("7-s1", "main.gd", "	if still > 0.0", "		return"),
        ],
        [
          "Press F6, strike, and let the fist hit you once.",
          key("Space"),
          {
            see: "Your blows are short and hard. The fist shakes the whole room.",
          },
        ],
      ],
      "Set still to 0.5. Now it is annoying. An effect is right when people feel it, but do not notice it.",
      [
        [
          "The game stops forever after the first blow.",
          "still has to become smaller before the return.",
        ],
        [
          "Some people feel sick.",
          "Shake little, and offer a switch for it in the settings. Many games have one.",
        ],
      ],
    ),
    quiz(
      "Why does the blow of the golem shake more than yours?",
      "Strength should be felt, and the golem is stronger",
      ["The picture is larger there", "So that you do not see the hit"],
      "If everything shakes the same, nothing is strong.",
      2,
    ),
  ),
  task(
    [
      "Hear what is coming",
      "Give each event its sound, and let the music become faster in the second phase.",
      "Eyes are at the hero, and ears are everywhere. A sound for the warning is the fairest help that you can give.",
      "A bell before each blow, a boom, and music that hurries.",
    ],
    godot(
      "Sounds of a fight",
      ["Script", "main.gd", "SOUNDS"],
      "tutorials/audio/audio_streams.html",
      [
        [
          "Press F6, and listen.",
          RUN,
          { see: "Music, but no blow makes a sound." },
        ],
        [
          "Write a list: which word belongs to which sound.",
          script("main.gd"),
          code("7-s2", "main.gd", "const SOUNDS", "}"),
        ],
        [
          "In _on_happened, play the sound for this word, if there is one.",
          script("main.gd", "_on_happened"),
          code("7-s2", "main.gd", "	if SOUNDS.has", "		play(SOUNDS"),
        ],
        [
          "At the roar, play the music a little faster.",
          script("main.gd", "_on_happened"),
          code("7-s2", "main.gd", '	if what == "roar"', "pitch_scale = 1.12"),
        ],
        [
          "Press F6, and fight until the second phase.",
          key("Space"),
          { see: "A bell warns you, and after the roar the music hurries." },
        ],
      ],
      "Look away from the screen, and jump or walk when the bell rings. How many blows do you escape only with your ears?",
      [
        [
          "The bell is hardly heard.",
          "Make the music quieter, and not the bell louder. volume_db of Music is -12 here.",
        ],
        [
          "One sound cuts off another one.",
          "Each needs its own player. The function play makes a new one every time.",
        ],
      ],
      "Not everybody can hear the bell. That is why the area and the raised arms are there, too. An important sign always needs two ways.",
    ),
    quiz(
      "Which sound of a boss fight is the most important one?",
      "The warning, because it helps players",
      ["The music", "The steps of the hero"],
      "All others are beautiful. This one saves a heart.",
      3,
    ),
  ),
  task(
    [
      "At once again",
      "Start the next try with one key, and show how near the last one was.",
      "People lose against a good boss ten or twenty times. If each time costs ten seconds of waiting, they stop after the third.",
      "“20 % were left. Best: 20 %.”, and R begins again at once.",
    ],
    godot(
      "Retry",
      ["Script", "main.gd", "ended"],
      "tutorials/io/saving_games.html",
      [
        [
          "Press F6, lose, and press R.",
          key("R"),
          { see: "GAME OVER. Nothing happens for six seconds." },
        ],
        [
          "In _unhandled_key_input, take the waiting out.",
          script("main.gd", "_unhandled_key_input"),
          code(
            "8-s1",
            "main.gd",
            "	if event.pressed and event.keycode == KEY_R",
            "KEY_R",
          ),
        ],
        [
          "In ended, work out how much of the boss was left, and keep the best result.",
          script("main.gd", "ended"),
          code("8-s1", "main.gd", "func ended", "	$Screen/News.text"),
        ],
        [
          "In _ready, read the best result of earlier days.",
          script("main.gd", "_ready"),
          code("8-s1", "main.gd", "	if FileAccess", "		best = int"),
        ],
        [
          "Press F6, lose, and press R.",
          key("R"),
          { see: "How much was left, and a new try in the same second." },
        ],
      ],
      "Compare the two endings. GAME OVER says: you are bad. A number says: you are nearly there.",
      [
        [
          "The best result is always 100.",
          "Compare with <, and not with >. Less that is left is better.",
        ],
        [
          "The text shows % and strange letters.",
          "In a text with % at the end, a real percent sign is written as %%.",
        ],
      ],
    ),
    quiz(
      "Somebody has just lost with 10 % left. What should happen?",
      "Show the 10 %, and start again with one key",
      ["Show a long film", "Send them back to the menu"],
      "Nearly won is the strongest wish to try again.",
      1,
    ),
  ),
  task(
    [
      "A hundred fights in a second",
      "Let a test player fight, and choose the health of the golem by its results.",
      "You have fought against your boss for days, so it is far too easy for you. The test player reacts like somebody who sees it for the first time.",
      "A golem that loses about every second fight.",
    ],
    godot(
      "Test player",
      ["Script", "main.gd", "measure"],
      BASICS,
      [
        [
          "Look at bot.gd. Before each move, it waits between 0.2 and 0.6 seconds, by chance.",
          script("bot.gd", "play"),
        ],
        [
          "In main.gd, write measure. It plays a hundred fights without pictures.",
          script("main.gd", "measure"),
          code("8-s2", "main.gd", "func measure", "			bot.play(one)"),
        ],
        [
          "Count who won, how long it took, and which attack hurt.",
          script("main.gd", "measure"),
          code("8-s2", "main.gd", "		seconds += one.seconds", "	print("),
        ],
        [
          "Call it for the key M.",
          script("main.gd", "_unhandled_key_input"),
          code("8-s2", "main.gd", "KEY_M", "		measure()"),
        ],
        [
          "Press F6, and press M. Stop, and read the line.",
          OUT,
          { see: "Not even one in four wins." },
        ],
        [
          "In fight.gd, give the golem 600 health, and measure again.",
          script("fight.gd"),
          code("8-s2", "fight.gd", "const FULL", "const FULL"),
        ],
        [
          "Press M a few times.",
          key("M"),
          { see: "About half of the fights are won, in about 35 seconds." },
        ],
      ],
      "Most hearts are lost to the fist. Give it 0.2 seconds more warning, and measure again. Then change it back, and choose what you like better.",
      [
        [
          "Nobody ever wins, and the numbers do not change.",
          "Bot.new() and Fight.new() have to stand inside of the loop.",
        ],
        [
          "The numbers are different each time.",
          "That is normal, because chance is part of it. Look at big differences only, or play a thousand fights.",
        ],
      ],
      "A first boss of a game may be won by most people in the second try. The last one may need twenty. The number is your decision, but now you know it.",
    ),
    quiz(
      "The test player wins only 18 of 100 fights. What do you change first?",
      "One number, and then you measure again",
      ["Everything at the same time", "The pictures"],
      "Otherwise you do not know which change has helped.",
      2,
    ),
  ),
];

export default Object.fromEntries(
  Array.from({ length: tasks.length / 2 }, (_, i) => [
    `boss-battle-design-${i + 1}`,
    { ...tasks[i * 2], second: tasks[i * 2 + 1] },
  ]),
);
