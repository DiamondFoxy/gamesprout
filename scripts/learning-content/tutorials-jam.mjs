// Tutorials: Your First Game Jam. Shorthand is documented in common.mjs, and `second` is the
// other task of a lesson. Every step was done in Godot 4.8 on 1 January 2027 and filmed
// (scripts/videos/godot). The videos show the same steps in the same order.
import { lessonsOf, quiz } from "./code-lessons.mjs";
import * as c from "./jam.mjs";

const D = "https://docs.godotengine.org/en/stable/";
const RUN = "Run bar ▸ Run Current Scene (F6)";
const script = (name, more) => `Script ▸ ${name}${more ? " ▸ " + more : ""}`;
const pre = [
  "Godot 4.3 or newer, with the project of this task. You can download it above the steps",
  "You can open a scene and run it, for example from Godot 4 Fundamentals",
  "You can change a line in a script. GDScript for Beginners teaches it",
];
/** Lines of a finished file, from one text to another one, below the line `after`. */
const code = (task, name, first, last = first, after = "") => {
  const rows = c.projects[task].end[name].trimEnd().split("\n");
  const top = rows.findIndex((row) => row.includes(after));
  const a = rows.findIndex((row, n) => n >= top && row.includes(first));
  const b = rows.findIndex((row, n) => n >= a && row.includes(last));
  if (a < 0 || b < 0)
    throw Error(`${task}: not in ${name}: ${first} … ${last}`);
  return {
    code: [
      name.endsWith(".md") ? "text" : "gdscript",
      rows.slice(a, b + 1).join("\n"),
    ],
  };
};
const main = (task, ...lines) => code(task, "main.gd", ...lines);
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
      "Ten minutes of ideas",
      "Find an idea that has the theme in its rules.",
      "In a game jam, people make a game for a given theme in a short time. The first hour decides most: a small idea with one strong rule can be finished.",
      "A plan with five ideas, and the one that you choose.",
    ],
    guide(
      "Jam plan",
      ["Script", "plan.md"],
      "getting_started/introduction/key_concepts_overview.html",
      [
        [
          "Open plan.md with a double click. Write down the theme and the time. Our practice jam has 48 hours, and its theme is Bigger.",
          script("plan.md"),
          code("1-s1", "plan.md", "Theme", "Time"),
        ],
        [
          "Write ideas for ten minutes, and do not judge them. The first ones are the ones that everybody has.",
          script("plan.md", "Ideas"),
          code("1-s1", "plan.md", "## Ideas", "A shadow"),
        ],
        [
          "Choose one. Say in two sentences what the player does, and where the theme is.",
          script("plan.md", "Chosen"),
          code("1-s1", "plan.md", "## Chosen", "Small, it"),
        ],
        [
          "Test your sentence: is the theme a rule, or only a picture? Here, growing decides whether a tree is a danger. Save with Ctrl+S.",
          script("plan.md"),
          { see: "A plan that fits on half a page." },
        ],
      ],
      "Tell your two sentences to somebody. If they ask “and then?”, the rule is still missing.",
      [
        [
          "I have no ideas at all.",
          "Write down twenty things that fit to the theme: a cake, a city, a lie. Then ask what somebody could do with each one.",
        ],
        [
          "I cannot decide.",
          "Take the one that you can play with circles in three hours. This is a better reason than the prettiest picture.",
        ],
      ],
      "Real jams are often on itch.io. Read the rules before you begin: some want everything to be made during the jam.",
    ),
    quiz(
      "The theme is Bigger. Which idea has it in the rules?",
      "You can only pass the gate when you are large enough",
      [
        "The game has very large letters",
        "A normal race with a giant in the background",
      ],
      "In the first one, the theme changes what the player does.",
      4,
    ),
  ),
  task(
    [
      "Cut it, and plan the hours",
      "Divide your idea into must, maybe and not now.",
      "Most jam games are never finished, because they were too large. Whoever cuts on Friday evening sleeps on Sunday.",
      "Three lists, and an hour for each part.",
    ],
    guide(
      "Scope",
      ["Script", "plan.md", "Must"],
      "tutorials/best_practices/project_organization.html",
      [
        ["Open plan.md, and read your idea once more.", script("plan.md")],
        [
          "Write the list Must. Without these things, it is not a game. Everything else comes under Only if there is time.",
          script("plan.md", "Must"),
          code("1-s2", "plan.md", "## Must", "- Music"),
        ],
        [
          "Write the list Not in this jam. Good ideas are kept there, and do not disturb you any longer.",
          script("plan.md", "Not in this jam"),
          code("1-s2", "plan.md", "## Not in", "A shop for hats"),
        ],
        [
          "Give each part its hours. The first finished build comes long before the end.",
          script("plan.md", "Hours"),
          code("1-s2", "plan.md", "## Hours", "submit"),
        ],
      ],
      "Count your list Must. If it has more than five lines, move one of them down.",
      [
        [
          "Everything is important.",
          "Imagine that the jam ends in three hours. What would you build then? This is your list Must.",
        ],
        [
          "I do not know how long something takes.",
          "Nobody does. Write a guess, and double it.",
        ],
      ],
    ),
    quiz(
      "It is Sunday, 2 pm, and you have a great new idea. Where does it go?",
      "Into the list for after the jam",
      ["Into the game at once", "Into the list Must"],
      "On the last day, every new part brings new mistakes, and no time to find them.",
      3,
    ),
  ),
  task(
    [
      "A circle that steers",
      "Make the snowball with one node and a few lines.",
      "Pictures cost hours, and a circle costs none. When the circle is fun, the picture will be, too.",
      "A white ball that goes left and right.",
    ],
    guide(
      "ball.gd",
      ["Scene", "Ball", "Attach Script"],
      "tutorials/2d/custom_drawing_in_2d.html",
      [
        [
          "Select Main, and add a Node2D with the name Ball. Set its Position to 480 and 130.",
          "Inspector ▸ Transform ▸ Position",
        ],
        [
          "Press Attach Script, switch Template off, and press Create.",
          "Scene ▸ Attach Script",
        ],
        [
          "Write how it moves, and what it looks like.",
          script("ball.gd"),
          code("2-s1", "ball.gd", "const SPEED", "draw_circle"),
        ],
        [
          "Save, and press F6. Use the arrow keys.",
          RUN,
          { see: "The ball goes to both sides, and stays in the window." },
        ],
      ],
      "Try SPEED with 200, and with 800. A jam game should answer quickly.",
      [
        [
          "I see no ball.",
          "Look at the Position. And _draw needs its line with draw_circle.",
        ],
        [
          "The ball leaves the window.",
          "clampf is missing. It keeps a number between two limits.",
        ],
      ],
    ),
    quiz(
      "Why does the jam begin with a circle, and not with a nice picture?",
      "So you find out early whether it is fun",
      ["Because Godot cannot load pictures", "Because judges like circles"],
      "An idea that is not fun can still be changed on Saturday morning.",
      4,
    ),
  ),
  task(
    [
      "The hill comes up",
      "Let trees and snow move towards the ball.",
      "The ball does not roll down the hill. The hill moves up instead. It looks the same, and you need no camera and no endless level.",
      "A hill that never ends.",
    ],
    guide(
      "add_thing",
      ["Script", "main.gd", "add_thing"],
      "getting_started/first_2d_game/05.the_main_game_scene.html",
      [
        [
          "Look at thing.gd. It draws a circle for each kind: blue for snow, and green for trees.",
          script("thing.gd"),
        ],
        [
          "Select Main, and attach a new script, without a template.",
          "Scene ▸ Attach Script",
        ],
        [
          "Count down the seconds until the next thing. Move all things up, and remove those that are far above.",
          script("main.gd", "_process"),
          main("2-s2", "var speed", "queue_free"),
        ],
        [
          "Make a new thing below the window, at a random place.",
          script("main.gd", "add_thing"),
          main("2-s2", "func add_thing", "add_child"),
        ],
        [
          "Save, and press F6.",
          RUN,
          { see: "Snow and trees come up, and pass the ball." },
        ],
      ],
      "Change 0.4 to 0.9 for a moment. How much forest is still fun?",
      [
        [
          "Everything gets slower and slower.",
          "Things above the window are never removed. Look at queue_free.",
        ],
        [
          "Nothing comes.",
          "They begin at y = 600, below the window, and need a moment. Then look whether speed is subtracted.",
        ],
      ],
    ),
    quiz(
      "Why are things removed above the window?",
      "Otherwise there are more and more, and the game gets slow",
      ["So they come back below", "So the ball cannot eat them twice"],
      "Nobody sees them there, but the computer still moves each one.",
      3,
    ),
  ),
  task(
    [
      "The rule of the theme",
      "Let the ball grow, and break trees when it is large.",
      "One rule carries the whole game: the same tree is first a danger, and later a prize. This is where Bigger is played, and not only seen.",
      "A ball that is careful first, and wild later.",
    ],
    guide(
      "touch(thing)",
      ["Script", "main.gd", "touch"],
      "tutorials/scripting/gdscript/gdscript_basics.html",
      [
        [
          "In ball.gd, give radius a set part. Each new value stays between two limits, and the ball is drawn again.",
          script("ball.gd", "radius"),
          code("3-s1", "ball.gd", "var radius", "queue_redraw"),
        ],
        [
          "In main.gd, compare the distance with both sizes.",
          script("main.gd", "_process"),
          main("3-s1", "if thing.position.distance_to", "touch(thing)"),
        ],
        [
          "Write what happens: snow makes larger, and from 40 on, trees break.",
          script("main.gd", "touch"),
          main("3-s1", "func touch", "thing.queue_free()", "func touch"),
        ],
        [
          "Save, and press F6. Eat snow first, and then look for trees.",
          RUN,
          { see: "After seven times, the trees are not dangerous any more." },
        ],
      ],
      "Say aloud when you feel strong. If this moment never comes, make the ball grow faster.",
      [
        [
          "The ball does not grow on the screen.",
          "queue_redraw is missing in set. Without it, Godot shows the old picture.",
        ],
        [
          "Trees break from the start.",
          "Look at BREAKS. The ball begins with 20, so it has to be larger than that.",
        ],
      ],
    ),
    quiz(
      "A broken tree costs the ball 8 of its radius. Why?",
      "So the player has to decide when it is worth it",
      ["So the ball never gets too fast", "Because trees are made of wood"],
      "Without a price, a large ball would never have to be careful again.",
      3,
    ),
  ),
  task(
    [
      "Start, points, and again",
      "Give the game a beginning, an end, and a new round.",
      "With these three things, it can be submitted. Everything after this moment makes it better, but no longer makes it possible.",
      "A complete small game on Saturday noon.",
    ],
    guide(
      "playing",
      ["Script", "main.gd", "playing"],
      "getting_started/first_2d_game/06.heads_up_display.html",
      [
        [
          "Look at the labels Title and Points. They are in the scene already.",
          "Scene ▸ Title",
        ],
        [
          "Add playing and points. Without playing, the hill stands still.",
          script("main.gd", "_process"),
          main("3-s2", "var playing", "var points"),
        ],
        [
          "Snow is worth 1 point, and a tree 5. Call end when a small ball hits a tree.",
          script("main.gd", "touch"),
          main("3-s2", "func touch", "end()"),
        ],
        [
          "Write start and end, and let Enter begin a round.",
          script("main.gd", "start"),
          main("3-s2", "func _unhandled_input", "$Title.show()"),
        ],
        [
          "Save, and press F6. Press Enter, and play two rounds.",
          RUN,
          { see: "The points stand in the middle, and Enter begins again." },
        ],
      ],
      "How long does it take from the crash to the next round? It should be less than two seconds.",
      [
        [
          "The new round begins with the old trees.",
          "start has to remove all children of Things.",
        ],
        [
          "Enter does nothing.",
          "Look at ui_accept, and at not playing. During a round, Enter shall do nothing.",
        ],
      ],
    ),
    quiz(
      "It is Saturday noon, and your game has a start, points and an end. What is true?",
      "You could submit it right now",
      ["Now you need a second level", "It is too ugly to be a game"],
      "From now on, there is always a version that works. This takes away the fear.",
      5,
    ),
  ),
  task(
    [
      "Faster and faster",
      "Let the hill speed up, but never become unfair.",
      "Without any change, a round has no story. With growing speed, every round ends, and everybody has a best moment.",
      "A hill that begins gently, and ends wildly.",
    ],
    guide(
      "minf",
      ["Script", "main.gd", "speed"],
      "classes/class_@globalscope.html",
      [
        [
          "Add time, which counts the seconds of a round.",
          script("main.gd"),
          main("4-s1", "var time"),
        ],
        [
          "Let the speed grow with the time. minf stops it at 640.",
          script("main.gd", "_process"),
          main("4-s1", "time += delta", "speed = minf"),
        ],
        [
          "Calculate the pause from the speed. So the gaps on the hill stay equally large.",
          script("main.gd", "_process"),
          main("4-s1", "next = 210.0"),
        ],
        [
          "In start, set time back to 0.",
          script("main.gd", "start"),
          main("4-s1", "func start", "time = 0.0"),
        ],
        [
          "Save, and press F6. Play three rounds, and write down how long each one was.",
          RUN,
          { see: "After half a minute, it is clearly faster." },
        ],
      ],
      "Your own rounds should last about a minute. New players will need half of it.",
      [
        [
          "Later there are hardly any things.",
          "next is still 0.7. At double speed, the gaps are twice as large then.",
        ],
        [
          "The second round begins as fast as the first one ended.",
          "time has to be set to 0 in start.",
        ],
      ],
    ),
    quiz(
      "Why is there a limit of 640 for the speed?",
      "At some point, nobody can react any more",
      ["Godot cannot move things faster", "So the numbers stay short"],
      "A hard game can be learned. An impossible one only ends.",
      2,
    ),
  ),
  task(
    [
      "One thing from the second list",
      "Add a star that makes the ball safe for five seconds.",
      "There are two hours left on Saturday evening. This is the moment for exactly one thing from Only if there is time.",
      "A golden ball that breaks everything.",
    ],
    guide(
      "safe = 5.0",
      ["Script", "main.gd", "safe"],
      "classes/class_canvasitem.html",
      [
        [
          "In thing.gd, add the star to the sizes and to the colors.",
          script("thing.gd"),
          code("4-s2", "thing.gd", "const SIZES", "const COLORS"),
        ],
        [
          "In main.gd, count safe down, and make the ball golden meanwhile.",
          script("main.gd", "_process"),
          main("4-s2", "safe -= delta", "$Ball.modulate"),
        ],
        [
          "One of twenty things becomes a star.",
          script("main.gd", "add_thing"),
          main("4-s2", "if randf() < 0.05", 'thing.kind = "star"'),
        ],
        [
          "A star gives five seconds, and then trees break as well. Set safe back in start, too.",
          script("main.gd", "touch"),
          main("4-s2", 'elif thing.kind == "star"', "elif $Ball.radius"),
        ],
        [
          "Save, press F6, and look for a star. Then stop for today.",
          RUN,
          { see: "A golden ball that no tree can stop." },
        ],
      ],
      "Ask yourself whether the game is better with the star. If you are not sure, take it out again.",
      [
        [
          "There are stars everywhere.",
          "0.05 means 5 of 100. With 0.5, every second thing is a star.",
        ],
        [
          "The ball stays golden.",
          "safe is not counted down. Look at safe -= delta.",
        ],
      ],
    ),
    quiz(
      "You have three hours left, and three ideas. What is wise?",
      "Finish one of them, and test it",
      ["Begin all three", "Ask for a longer jam"],
      "Three half things are worth nothing at the end. One finished thing is worth a lot.",
      5,
    ),
  ),
  task(
    [
      "Five pictures, one style",
      "Put pictures in the place of the circles.",
      "On Sunday morning, the rules are ready, so each picture will really be used. The same dark line and few colors make them belong together.",
      "A snowy hill instead of colored circles.",
    ],
    guide(
      "draw_texture",
      ["Script", "thing.gd", "_draw"],
      "tutorials/2d/custom_drawing_in_2d.html",
      [
        [
          "Look at the five pictures in the FileSystem. You can use them, or draw your own ones.",
          "FileSystem ▸ tree.svg",
        ],
        [
          "Select Hill, and drag hill.svg onto Texture.",
          "Inspector ▸ TextureRect ▸ Texture",
        ],
        [
          "In ball.gd, draw the picture as large as the radius, and let the ball turn.",
          script("ball.gd", "_draw"),
          code("5-s1", "ball.gd", "func _draw", "draw_texture_rect"),
        ],
        [
          "In thing.gd, pictures take the place of the colors.",
          script("thing.gd"),
          code("5-s1", "thing.gd", "const PICTURES", "draw_texture("),
        ],
        [
          "Save, and press F6.",
          RUN,
          { see: "The same rules, and a new game." },
        ],
      ],
      "Look at the game from two meters away. Can you still tell snow from trees at once?",
      [
        [
          "The pictures lie beside the place where things touch.",
          "Half of the size has to be subtracted, so that the middle is at the right place.",
        ],
        [
          "The ball turns in the wrong direction.",
          "Change += to -= in the line with rotation.",
        ],
      ],
      "Only use pictures that you may use: your own ones, or some with a free licence. Write down where they come from.",
    ),
    quiz(
      "You have one hour for pictures. What helps the most?",
      "The same line and few colors for all of them",
      ["One perfect tree", "As many colors as possible"],
      "Simple pictures that fit together look better than one masterpiece among circles.",
      1,
    ),
  ),
  task(
    [
      "An hour for the feeling",
      "Let the ball get flat, the hill shake, and snow fly.",
      "Nobody can say why, but everybody feels it: small answers to each touch make a game alive. Three of them are enough.",
      "Each bite and each crash can be felt.",
    ],
    guide(
      "create_tween",
      ["Script", "main.gd", "shake"],
      "classes/class_tween.html",
      [
        [
          "In ball.gd, add flat. Below 1, the ball is pressed together, and becomes round again by itself.",
          script("ball.gd"),
          code("5-s2", "ball.gd", "scale.y = flat", "flat = move_toward"),
        ],
        [
          "In main.gd, write shake and burst. Flakes is a node that throws snow once.",
          script("main.gd", "shake"),
          main("5-s2", "func shake", "$Flakes.restart()"),
        ],
        [
          "Call them in touch: a little for a broken tree, and a lot for a crash.",
          script("main.gd", "touch"),
          main("5-s2", "func touch", "burst(thing.position)"),
        ],
        [
          "Save, and press F6.",
          RUN,
          { see: "The ball gets flat, and snow flies with each touch." },
        ],
      ],
      "Set all numbers of shake to 0, and play again. Then you know what they are worth.",
      [
        [
          "The hill stands crooked after a crash.",
          "The last line of shake has to bring it back to Vector2.ZERO.",
        ],
        [
          "I feel sick.",
          "Take smaller numbers. Some players do not like shaking, so less is better.",
        ],
      ],
    ),
    quiz(
      "Which touch should shake the most?",
      "The crash that ends the round",
      ["Each bit of snow", "The press on Enter"],
      "Strong effects are for important moments. Otherwise nobody notices them any longer.",
      3,
    ),
  ),
  task(
    [
      "Two sounds",
      "Add a bright sound for snow, and a dull one for trees.",
      "Sound is half of the feeling, and takes half an hour. Many jam games have none, so yours will stand out.",
      "A hill that can be heard.",
    ],
    guide(
      "AudioStreamPlayer",
      ["Scene", "Add Child Node", "AudioStreamPlayer"],
      "tutorials/audio/audio_streams.html",
      [
        [
          "Add an AudioStreamPlayer to Main, and call it Eat. Drag eat.wav onto Stream, and set Volume dB to -8.",
          "Inspector ▸ AudioStreamPlayer ▸ Stream",
        ],
        [
          "Add a second one with the name Crash and the file crash.wav. Set its Volume dB to -4.",
          "Inspector ▸ AudioStreamPlayer ▸ Volume dB",
        ],
        [
          "Call play in touch, where each thing happens.",
          script("main.gd", "touch"),
          main("6-s1", "func touch", "$Crash.play()"),
        ],
        [
          "Save, and press F6. Listen with your eyes closed for a moment.",
          RUN,
          { see: "You know whether it was snow or a tree." },
        ],
      ],
      "Play with headphones. If a sound hurts, make it quieter.",
      [
        [
          "I hear nothing.",
          "Look at Stream in both nodes, and at the volume of your computer.",
        ],
        [
          "Godot says that it cannot call play on a null value.",
          "The node has another name. $Eat looks for a child with exactly this name.",
        ],
      ],
    ),
    quiz(
      "You have ten minutes for sound. What do you take?",
      "One sound for something good, and one for something bad",
      ["A long piece of music", "A sound for each menu button"],
      "These two tell the player the most.",
      3,
    ),
  ),
  task(
    [
      "Help on the first screen",
      "Show the keys, and let M switch the sound off.",
      "In a jam, people play forty games in a row, and nobody reads a long text. What you do not show on the first screen does not exist.",
      "A first screen that explains itself.",
    ],
    guide(
      "set_bus_mute",
      ["Script", "main.gd", "_unhandled_input"],
      "tutorials/audio/audio_buses.html",
      [
        [
          "Write _ready, and put the keys into the title.",
          script("main.gd", "_ready"),
          main("6-s2", "func _ready", "$Title.text"),
        ],
        [
          "Let M switch the sound off and on.",
          script("main.gd", "_unhandled_input"),
          main("6-s2", "event is InputEventKey", "set_bus_mute"),
        ],
        [
          "All sounds go through the bus Master, so one line is enough for all of them.",
          "Audio ▸ Master",
        ],
        [
          "Save, and press F6. Press M during a round.",
          RUN,
          { see: "The game goes on without sound." },
        ],
      ],
      "Show the first screen to somebody for five seconds, and close it. Which keys do they remember?",
      [
        [
          "The text is not in the middle.",
          "Select Title, and set Horizontal Alignment to Center.",
        ],
        [
          "M also works in the title, but I hear no difference.",
          "There is no sound in the title. Begin a round, and eat some snow.",
        ],
      ],
    ),
    quiz(
      "Where do you explain the keys in a jam game?",
      "On the first screen, in a few words",
      ["Only on the web page", "In a file beside the game"],
      "Many people download ten games at once, and never see your page again.",
      1,
    ),
  ),
  task(
    [
      "The first finished build",
      "Export the game for Windows, and play it outside of Godot.",
      "A build is the game as others get it. It nearly always shows something that nobody has seen in the editor, so it has to come hours before the end.",
      "SnowballHill.exe, which runs without Godot.",
    ],
    guide(
      "Export",
      ["Project", "Export…", "Windows Desktop"],
      "tutorials/export/exporting_projects.html",
      [
        [
          "Press F6. After lunch, a best score was added, and the help has moved into a file of its own: help.txt. Play one round, and start the game again.",
          RUN,
          { see: "The help, and below it your best score." },
        ],
        [
          "Open Export… in the menu Project. Press Add…, and choose Windows Desktop.",
          "Project ▸ Export… ▸ Add…",
          {
            see: "If Godot asks for export templates, press Manage Export Templates, and download them once. They are large.",
          },
        ],
        [
          "Press Export Project…. Make the folder build, switch Export With Debug off, and save as SnowballHill.exe.",
          "Export ▸ Export Project…",
        ],
        [
          "Close Godot, or leave it alone. Open the folder build, and start SnowballHill.exe.",
          "build ▸ SnowballHill.exe",
          {
            see: "Your game in a window of its own, but the help is missing. The next task finds out why.",
          },
        ],
      ],
      "Write down the size of the file. Some jams have a limit.",
      [
        [
          "No export template was found.",
          "Open Editor ▸ Manage Export Templates, and download those for your version of Godot.",
        ],
        [
          "Windows warns about an unknown program.",
          "This is normal for a program without a signature. Write on your page that you made it yourself, and offer a version for the browser.",
        ],
      ],
      "For macOS and Linux, you add one more preset each. Only offer what somebody has really tried.",
    ),
    quiz(
      "When do you make the first build?",
      "Hours before the end, as soon as a round can be played",
      ["Five minutes before the end", "Only after the jam"],
      "A build takes two minutes. Repairing what it shows can take two hours.",
      3,
    ),
  ),
  task(
    [
      "The bug that only the build has",
      "Find out why the help is missing in the build, and repair it.",
      "In the editor, everything worked. A build only holds what Godot has packed. That is why you test the build, and not the project.",
      "A build that shows the same as the editor.",
    ],
    guide(
      "Export filter",
      ["Project", "Export…", "Resources"],
      "tutorials/export/exporting_projects.html",
      [
        [
          "Press F6, and then start SnowballHill.exe. Compare both first screens.",
          "build ▸ SnowballHill.exe",
          { see: "In the build, only the best score is left." },
        ],
        [
          "Look where the help comes from. Godot packs scenes, scripts, pictures and sounds by itself, but no plain text files.",
          script("main.gd", "_ready"),
          main("7-s2", "help.txt"),
        ],
        [
          "Open Export…, and choose the tab Resources. Write *.txt into Filters to export non-resource files/folders.",
          "Project ▸ Export… ▸ Resources",
        ],
        [
          "Press Export Project… once more, and save into the same file.",
          "Export ▸ Export Project…",
        ],
        [
          "Start SnowballHill.exe again.",
          "build ▸ SnowballHill.exe",
          { see: "The help is there." },
        ],
      ],
      "Copy the folder build to another place, or better to another computer, and try it there. This is the only test that counts.",
      [
        [
          "The help is still missing.",
          "You may have started the old file. Look at its time, and whether *.txt stands in the filter of the right preset.",
        ],
        [
          "My game has JSON or CSV files.",
          "They need the same care. Write all kinds with commas between them: *.txt, *.json, *.csv.",
        ],
      ],
      "Another classic: the names Tree.svg and tree.svg are the same in the project on Windows, but not in a build. Write names exactly.",
    ),
    quiz(
      "Something works in the editor, but not in the build. What do you think of first?",
      "A file that was not packed, or has another name",
      ["The computer is too slow", "The game needs more trees"],
      "In the editor, all files of the project are there. In a build, only what was packed.",
      2,
    ),
  ),
  task(
    [
      "A version for the browser",
      "Export the game for the web, and pack it.",
      "Nobody has to install anything for a game in the browser. In jams, such games are played much more often.",
      "A folder with index.html, ready for a web page.",
    ],
    guide(
      "Web",
      ["Project", "Export…", "Web"],
      "tutorials/export/exporting_for_web.html",
      [
        [
          "Open Export… again, press Add…, and choose Web.",
          "Project ▸ Export… ▸ Add…",
        ],
        [
          "Press Export Project…. Make the folder web, and save as index.html.",
          "Export ▸ Export Project…",
          { see: "Several files that begin with index." },
        ],
        [
          "A browser does not run it from a folder. Press Remote Deploy at the top right in Godot, and choose Run in Browser.",
          "Run bar ▸ Remote Deploy ▸ Run in Browser",
          { see: "The same game in your browser." },
        ],
        [
          "Mark all files in the folder web, and pack them into one ZIP. index.html has to lie at the top, and not in another folder.",
          "web ▸ All files ▸ Compress to ZIP file",
        ],
      ],
      "Click into the game first, so the browser gives it the keys. Write this on your page, too.",
      [
        [
          "I see only a black page.",
          "You have opened index.html with a double click. Use Run in Browser, or put it on your page as a draft.",
        ],
        [
          "There is no sound at first.",
          "Browsers wait for the first click or key. Your title with Enter does this already.",
        ],
      ],
      "On itch.io, choose HTML as the kind of project, upload the ZIP, and tick that this file will be played in the browser.",
    ),
    quiz(
      "Why do many jam games run in the browser?",
      "Players can try them at once",
      ["They look better there", "Programs for Windows are not allowed"],
      "Each step before the first round costs you players.",
      1,
    ),
  ),
  task(
    [
      "Submit, and look back",
      "Write the text for your page, submit, and keep what you have learned.",
      "The last hour belongs to the page and not to the game. And five minutes of looking back make your next jam better.",
      "A submitted game, and three honest sentences.",
    ],
    guide(
      "README",
      ["Script", "README.md"],
      "about/complying_with_licenses.html",
      [
        [
          "Write README.md: what it is, the keys, the program, and who made the pictures and sounds.",
          script("README.md"),
          code("8-s2", "README.md", "Made in 48", "Pictures and"),
        ],
        [
          "Take a cover that can be read when it is small, and two pictures from the middle of a round. cover.svg is an example.",
          "FileSystem ▸ cover.svg",
        ],
        [
          "Submit two hours before the end. Then open your own page like a stranger, and play from there.",
          "Jam page ▸ Submit",
        ],
        [
          "Write into plan.md what was good, what was hard, and what you do in another way next time.",
          script("plan.md", "After the jam"),
          code("8-s2", "plan.md", "## After the jam", "Next time"),
        ],
      ],
      "Play five games of others, and write a kind and useful comment to each one. This is how you find your first players.",
      [
        [
          "My game is not good enough to show.",
          "A jam is for practice, and everybody knows it. A finished small game is more than most people ever make.",
        ],
        [
          "I find a bug after the end.",
          "Write it on your page, and read the rules. Many jams allow repairs, but no new things.",
        ],
      ],
    ),
    quiz(
      "What do you write down after a jam?",
      "What was good, what was hard, and what you will change",
      ["Only your place in the list", "Nothing, because it is over"],
      "Your next jam begins with these three sentences.",
      4,
    ),
  ),
];

export default lessonsOf("your-first-game-jam", tasks);
