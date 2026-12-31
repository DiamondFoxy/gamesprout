// Tutorials: Game Audio Basics. Shorthand is documented in common.mjs, and `second` is the
// other task of a lesson. Every step was done in Godot 4.8 on 31 December 2026 and filmed
// (scripts/videos/godot). The videos show the same steps in the same order. Making single
// sounds is taught in Sound Effects in Audacity, and players and buses in Sound in Godot.
import * as c from "./bakery.mjs";

const D = "https://docs.godotengine.org/en/stable/";
const RUN = "Run bar ▸ Run Current Scene (F6)";
const script = (name, more) => `Script ▸ ${name}${more ? " ▸ " + more : ""}`;
const file = (name) => "FileSystem dock ▸ " + name;
const inspector = (more) => "Inspector ▸ " + more;
const game = (more) => "Game window ▸ " + more;
const pre = [
  "Godot 4.3 or newer, with the project of this task. You can download it above the steps",
  "You can open a scene and run it, for example from Godot 4 Fundamentals",
  "Headphones or speakers. The videos describe every sound in their subtitles, too",
];
/** Lines of a finished file, from one text to another one, below the line `after`. */
const code = (task, name, first, last = first, after = "") => {
  const rows = c.projects[task].end[name].trimEnd().split("\n");
  const top = rows.findIndex((row) => row.includes(after));
  const a = rows.findIndex((row, n) => n >= top && row.includes(first));
  const b = rows.findIndex((row, n) => n >= a && row.includes(last));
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
  ...{ task: title, goal, why, result, engines: ["godot"] },
  pre,
  godot: guide,
  q,
});

const tasks = [
  task(
    [
      "The list of all sounds",
      "Give two moments of a silent game their sound, and let the game tell you what is still silent.",
      "Sounds are often added one by one, wherever somebody thinks of one. In the end, the most important moment is silent, and nobody knows why the game feels empty.",
      "A mouse that you hear kneading, and a list of six moments without a sound.",
    ],
    godot(
      "Sound list",
      ["Script", "sound.gd", "LIST"],
      "getting_started/step_by_step/signals.html",
      [
        [
          "Press F6. A kneads the dough, S uses the oven, and D sells bread to the bear. Bake one loaf and sell it. Not a single sound.",
          RUN,
        ],
        [
          "Look at bakery.gd. Everything that happens is sent with the signal happened, together with a name such as knead or oven.",
          script("bakery.gd", "knead"),
          code("1-s1", "bakery.gd", "func knead", 'emit("dough")'),
        ],
        [
          "Open sound.gd. Write a list with the name of a moment on the left and its sound on the right.",
          script("sound.gd"),
          code("1-s1", "sound.gd", "const LIST", "}"),
        ],
        [
          "Listen to the signal of the bakery. When a moment is in the list, play it. If not, print its name.",
          script("sound.gd", "hear"),
          code("1-s1", "sound.gd", "func _ready", "Silent: "),
        ],
        [
          "Press F6, and bake and sell one loaf again. Then read the Output.",
          "Output",
          {
            see: "Kneading and the oven door can be heard. Everything else is printed as silent.",
          },
        ],
      ],
      "Press E while the game runs. The screen turns black. Which moments of the bakery can you still follow with your ears?",
      [
        [
          "Nothing is played, and nothing is printed.",
          "The signal is not connected. Look at the line in _ready.",
        ],
        [
          "A name is printed although it is in the list.",
          "The name is written differently. It has to be exactly the word that the bakery sends.",
        ],
      ],
      "The bakery does not know that there are sounds. So you can change all of them in one place, and the game still runs without this script.",
    ),
    quiz(
      "What is the use of printing the silent moments?",
      "The game shows you itself what you have forgotten",
      ["The sounds load faster", "The players can read them"],
      "While you play, you miss a silent moment easily. A list does not.",
      1,
    ),
  ),
  task(
    [
      "Every moment has a voice",
      "Fill the whole list, and let many sounds play at the same time.",
      "If one player plays everything, each new sound cuts off the last one. The dough is finished, but the plop is lost under the next knock on the table.",
      "A bakery where every moment is heard until its end.",
    ],
    godot(
      "Polyphonic player",
      ["Script", "sound.gd", "AudioStreamPolyphonic"],
      "classes/class_audiostreampolyphonic.html",
      [
        [
          "Press F6, and press A and S quickly. The oven door cuts off the kneading, and many moments are silent.",
          RUN,
        ],
        [
          "Write the seven other moments into the list. The files are in the project.",
          script("sound.gd", "LIST"),
          code("1-s2", "sound.gd", '	"bread"', '	"oops"'),
        ],
        [
          "Give the player Voice a polyphonic stream. It is like a table with room for 32 sounds.",
          script("sound.gd", "_ready"),
          code("1-s2", "sound.gd", "var voices", "voices = "),
        ],
        [
          "Now hear puts each sound onto this table, instead of exchanging the one before.",
          script("sound.gd", "hear"),
          code("1-s2", "sound.gd", "func hear", "Silent: "),
        ],
        [
          "Press F6, and bake one loaf as fast as you can.",
          RUN,
          {
            see: "All sounds go on until their end, and the Output stays empty.",
          },
        ],
      ],
      "Press E, and bake with your eyes closed. Bell, oven, coins: can you sell a loaf without seeing anything?",
      [
        [
          "voices is null.",
          "Call play first. Only a player that runs has a table for sounds.",
        ],
        [
          "One moment still has no sound.",
          "Look into the Output. The name of the moment is printed there.",
        ],
      ],
      "polyphony is 32 at first. When all places are taken, a new sound is not played. A small game never needs so many.",
    ),
    quiz(
      "Why did the plop of the finished dough get lost before?",
      "One player held only one sound, and the next one took its place",
      ["The file was too short", "The plop was too quiet"],
      "An AudioStreamPlayer has one stream. A new stream ends the old one.",
      2,
    ),
  ),
  task(
    [
      "What matters most?",
      "Order the sounds by importance, and make the less important ones quieter.",
      "When everything is loud, nothing is important. You knead a hundred times, but the bell rings once. Whoever misses it loses a guest.",
      "A bell and a finished loaf that stand out, and kneading that stays in the background.",
    ],
    godot(
      "Levels in decibels",
      ["Script", "sound.gd", "QUIETER"],
      "tutorials/audio/audio_buses.html#decibel-scale",
      [
        [
          "Press F6, and knead until the bell rings. The knocking is as loud as the bell.",
          RUN,
        ],
        [
          "Divide the moments into three groups. Signals that call you: guest, done, burnt and oops. Answers to what you do: oven, dough, bread and sale. And what you hear all the time: knead.",
          "On paper",
        ],
        [
          "Write how much quieter each answer is, in decibels. 6 decibels less is about half as strong, and 20 less is a tenth.",
          script("sound.gd", "QUIETER"),
          code("2-s1", "sound.gd", "## How much", "const QUIETER"),
        ],
        [
          "Use the number while playing. A moment that is not in the list gets 0, which means as loud as the file is.",
          script("sound.gd", "hear"),
          code("2-s1", "sound.gd", "voices.play_stream", "QUIETER.get"),
        ],
        [
          "Press F6, and knead until the bell rings.",
          RUN,
          { see: "The bell now stands above everything else." },
        ],
      ],
      "Ask somebody to knead and talk to you at the same time. Do they turn around when the bell rings?",
      [
        [
          "The numbers make the sounds louder.",
          "There is a minus missing before QUIETER.get. Above 0, a sound becomes stronger than its file.",
        ],
        [
          "One sound is still too loud, although its number is right.",
          "Its file is louder than the others. Bring all files to one loudness first, as in Sound Effects in Audacity.",
        ],
      ],
      "All files of this project have about the same highest peak. That is why the numbers in the script are enough.",
    ),
    quiz(
      "Which sound of the bakery should be the quietest?",
      "Kneading, because you hear it all the time",
      ["The bell, because it is rare", "The loaf that burns"],
      "What repeats often tires the ear. What is rare and important may be loud.",
      1,
    ),
  ),
  task(
    [
      "Room at the top",
      "Build a meter, and leave enough room for the moment when everything happens at once.",
      "One sound alone is never the problem. But sounds add up. Above 0 decibels, the computer cuts off the peaks, and it crackles.",
      "A meter in the game that stays green, even in the rush hour.",
    ],
    godot(
      "Peak meter",
      ["Script", "meter.gd", "_process"],
      "classes/class_audioserver.html#class-audioserver-method-get-bus-peak-volume-left-db",
      [
        [
          "Press F6, and then R. This is the rush hour: nine sounds within half a second.",
          game("R"),
        ],
        [
          "Open meter.gd. Ask the bus Master for its loudest place, many times a second. Let the number fall slowly, so that your eye can follow.",
          script("meter.gd", "_process"),
          code("2-s2", "meter.gd", "var top", "queue_redraw"),
        ],
        [
          "Draw a bar from -60 to 0. If it was above 0 even once, it stays red, so that you cannot miss it.",
          script("meter.gd", "_draw"),
          code("2-s2", "meter.gd", "func _draw", "draw_string"),
        ],
        ["Press F6, and then R.", game("R"), { see: "The bar turns red." }],
        [
          "Select Voice, and set Volume dB to -8. All sounds sink together, and their order stays the same.",
          inspector("Volume dB"),
        ],
        [
          "Press F6, and then R again.",
          game("R"),
          { see: "The bar stays green." },
        ],
      ],
      "Set Volume dB to -30. The meter is green, but is the game still pleasant to hear? Good is as loud as possible without ever being red.",
      [
        [
          "The bar jumps so quickly that I cannot read it.",
          "Take a smaller number than 15. It says how many decibels the bar falls in a second.",
        ],
        [
          "The bar does not turn red every time I press R.",
          "Once is enough to crackle. Always test the worst moment, and not a quiet one.",
        ],
      ],
      "The free room between your loudest moment and 0 is called headroom. Music will need some of it later.",
    ),
    quiz(
      "Each sound alone stays below 0. Why can the game still be too loud?",
      "Sounds that play at the same time add up",
      ["The meter is wrong", "Long sounds are louder than short ones"],
      "Two equal peaks at the same moment are 6 decibels stronger than one.",
      2,
    ),
  ),
  task(
    [
      "Notes that mean something",
      "Say yes and no with a few notes from one single sound.",
      "Everybody understands it at once: notes that rise are good, and notes that fall are not. You need no words for that, and no translation.",
      "A loaf that is ready with four notes, a sale that climbs, and a no that sinks.",
    ],
    godot(
      "Pitch from half steps",
      ["Script", "sound.gd", "play_note"],
      "classes/class_audiostreamplaybackpolyphonic.html",
      [
        [
          "Press F6, and bake a loaf. Good and bad news are noises, and you have to learn them by heart.",
          RUN,
        ],
        [
          "Take dough, done, sale and oops out of LIST. They will be notes from now on.",
          script("sound.gd", "LIST"),
        ],
        [
          "Write a small melody for each of them. The numbers count half steps, like the keys of a piano: 0 is C, 4 is E, 7 is G, and 12 is the next C.",
          script("sound.gd", "MELODY"),
          code("3-s1", "sound.gd", "const NOTE", "}"),
        ],
        [
          "When a moment has a melody, sing it. Otherwise, take the sound from the list.",
          script("sound.gd", "hear"),
          code("3-s1", "sound.gd", "	if event in MELODY", "elif"),
        ],
        [
          "Play one note after the other. Twelve half steps higher is twice as fast, so each half step is the twelfth root of two.",
          script("sound.gd", "sing"),
          code("3-s1", "sound.gd", "func sing", "voices.play_stream"),
        ],
        [
          "Press F6, and bake and sell a loaf. Then press D once more, although nobody is there.",
          RUN,
          { see: "Good news rises, and the no goes down." },
        ],
      ],
      "Turn a melody around, and write 16, 12, 7 for the sale. Does it still feel like good news?",
      [
        [
          "All notes sound at the same time.",
          "The await in sing is missing. It waits a tenth of a second after each note.",
        ],
        [
          "High notes are shorter than low ones.",
          "That is normal here. The same file is played faster, so it ends earlier.",
        ],
      ],
      "One file is enough for all of them. That saves work, and the moments sound like one family.",
    ),
    quiz(
      "You want the next C above. By how many half steps do you go up?",
      "12",
      ["7", "8"],
      "After twelve half steps, the same note comes again, and it vibrates twice as fast.",
      2,
    ),
  ),
  task(
    [
      "In tune with the music",
      "Let the kneading play along with the music, without a single wrong note.",
      "Sounds with a pitch are music, whether you want it or not. When they do not fit, a game feels cheap, and few people can say why.",
      "Kneading that sounds like a small song above the music.",
    ],
    godot(
      "Pentatonic scale",
      ["Script", "sound.gd", "SCALE"],
      "tutorials/audio/audio_streams.html",
      [
        [
          "Press F6, and knead. Each time, one of twelve notes is played by chance, and many of them rub against the music.",
          RUN,
        ],
        [
          "The music is in C. Write five notes that always fit: C, D, E, G and A. This is the pentatonic scale.",
          script("sound.gd", "SCALE"),
          code("3-s2", "sound.gd", "## Five notes", "const SCALE"),
        ],
        [
          "Count how often the mouse has kneaded.",
          script("sound.gd"),
          code("3-s2", "sound.gd", "var kneads"),
        ],
        [
          "Take the next note of the scale each time. After the fifth one, it begins again.",
          script("sound.gd", "hear"),
          code("3-s2", "sound.gd", '	if event == "knead"', "kneads += 1"),
        ],
        [
          "Press F6, and knead ten times.",
          RUN,
          {
            see: "Five notes go up, and the dough is finished with the fifth one.",
          },
        ],
      ],
      "Replace the line with SCALE.pick_random(). Now chance plays the melody, and it still fits. That is the secret of these five notes.",
      [
        [
          "It still sounds wrong.",
          "Your music is in another key. Look for its lowest, calm note, and add the half steps from C to it to every number.",
        ],
        [
          "An error speaks of an index out of bounds.",
          "The % is missing. It makes the number begin at 0 again after the last note.",
        ],
      ],
      "The five notes also tell something: when you hear the highest one, the dough is ready. You can count with your ears.",
    ),
    quiz(
      "Why these five notes, and not all twelve?",
      "They fit together in every order",
      ["They are the loudest ones", "Godot knows only five notes"],
      "The two pairs of notes that rub the most are left out of this scale.",
      1,
    ),
  ),
  task(
    [
      "See where sounds sit",
      "Build a picture of all pitches, and find out why the bell gets lost.",
      "The bell is loud enough, and still people miss it while the oven runs. Then more volume does not help. Two sounds sit at the same place.",
      "Forty bars in the game that show the oven and the bell at the same pitches.",
    ],
    godot(
      "Spectrum analyzer",
      ["Audio", "Master", "SpectrumAnalyzer"],
      "classes/class_audioeffectspectrumanalyzer.html",
      [
        [
          "Press F6. Listen to the bell when the bear comes. Then start again, press S at once, and listen to it while the oven runs. One dough is ready for you.",
          RUN,
        ],
        [
          "Open Audio at the bottom. On the bus Master, choose Add Effect and SpectrumAnalyzer. It changes nothing. It only measures.",
          "Audio ▸ Master ▸ Add Effect",
        ],
        [
          "Open view.gd. Divide the pitches from 60 to 8000 hertz into 40 bars. Each bar is the same musical step above the last one, because this is how we hear.",
          script("view.gd", "hertz"),
          code("4-s1", "view.gd", "const BARS", "return DEEP"),
        ],
        [
          "Ask the analyzer for the strength of each part, and draw it.",
          script("view.gd", "_draw"),
          code("4-s1", "view.gd", "func _draw", "draw_rect(Rect2(bar"),
        ],
        [
          "Press F6. Look at the bars when the bell rings, and then when only the oven runs.",
          RUN,
          {
            see: "The bell and the whistle of the oven fill the same turquoise bars.",
          },
        ],
      ],
      "Knead, open the oven, and sell. For each sound, say first whether its bars will be on the left or on the right, and then look.",
      [
        [
          "An error speaks of a null value.",
          "The analyzer is missing, or it is not the first effect of Master. The script asks for bus 0 and effect 0.",
        ],
        [
          "All bars are at the top or at the bottom.",
          "Change the 75. A larger number shows quieter sounds, too.",
        ],
      ],
      "When a loud sound hides another one at the same pitch, this is called masking. It is the reason why a full game can sound like mud.",
    ),
    quiz(
      "The bell and the oven have the same pitch. What helps the bell the least?",
      "Making everything louder",
      ["Taking this pitch away from the oven", "Giving the bell another pitch"],
      "If both get louder, they still cover each other just as much.",
      3,
    ),
  ),
  task(
    [
      "Make room for the bell",
      "Take away only those pitches of the oven that the bell needs.",
      "You do not have to choose between a warm oven and a clear bell. The oven is a deep sound. Its high whistle is not important to anybody.",
      "A bell that is clear while the oven runs, and an oven that still hums.",
    ],
    godot(
      "Low-pass filter",
      ["Audio", "Room", "LowPassFilter"],
      "classes/class_audioeffectlowpassfilter.html",
      [
        [
          "Press F6, then S at once, and wait for the bell while the oven runs. The bars show why it gets lost.",
          RUN,
        ],
        [
          "Open Audio, choose Add Bus, and name it Room. Everything that only fills the room belongs here.",
          "Audio ▸ Add Bus",
        ],
        [
          "Give Room the effect LowPassFilter. It lets deep pitches pass, and holds back the high ones.",
          "Audio ▸ Room ▸ Add Effect",
        ],
        [
          "Click the effect, and set Cutoff to 400 Hz. The bell begins at about 1200.",
          inspector("Cutoff"),
        ],
        ["Select Hum, and set its Bus to Room.", inspector("Bus")],
        [
          "Press F6, press S at once, and wait for the bell again.",
          RUN,
          {
            see: "The turquoise bars stay empty until the bell fills them.",
          },
        ],
      ],
      "Set Cutoff to 100, and then to 2000. When does the oven lose its warmth, and when does the bell get lost again?",
      [
        [
          "Nothing has changed.",
          "Look at the Bus of Hum. As long as it is Master, the sound does not pass through Room.",
        ],
        [
          "The bell sounds dull as well.",
          "The filter is on Master and not on Room.",
        ],
      ],
      "We measured it: at the pitches of the bell, the oven is 19 decibels quieter now, and its deep hum is just as strong as before.",
    ),
    quiz(
      "Why is the filter not simply on Master?",
      "It would take the high pitches from the bell, too",
      ["Master allows no effects", "It would be too slow"],
      "Only sounds that may become dull go through this bus.",
      1,
    ),
  ),
  task(
    [
      "Before, now, after",
      "Build the great moment of the bakery from three sounds, one after the other.",
      "A good moment does not begin with its loudest sound. In a film, you hear the lid of the treasure chest first. For half a second you wait, and then it is twice as good.",
      "A loaf that is announced by the oven door and the steam, and then rewarded.",
    ],
    godot(
      "Layers in time",
      ["Script", "sound.gd", "BEFORE"],
      "classes/class_audiostreamplaybackpolyphonic.html",
      [
        [
          "Press F6, bake a loaf, and take it out. A short crackling, and it is over.",
          RUN,
        ],
        [
          "Take bread out of LIST, and give it a melody: 12, 16, 19. This is the reward at the end.",
          script("sound.gd", "MELODY"),
          code("5-s1", "sound.gd", '	"bread": [12'),
        ],
        [
          "Write what comes before: the door, the steam and the crust. Each part has a sound, its decibels, and the time until the next one.",
          script("sound.gd", "BEFORE"),
          code("5-s1", "sound.gd", "## What comes before", "}"),
        ],
        [
          "In hear, play these parts one after the other, before anything else.",
          script("sound.gd", "hear"),
          code("5-s1", "sound.gd", "	for part in BEFORE", "part[2]"),
        ],
        [
          "Press F6, and bake once more.",
          RUN,
          { see: "Door, steam, crackling, and then three high notes." },
        ],
      ],
      "Set all times to 0, so that everything comes at once. Then set them to 1. Where does waiting become boring?",
      [
        [
          "The notes come first, and the door after them.",
          "The loop has to stand above the question for MELODY.",
        ],
        [
          "It takes too long.",
          "Only great moments may take their time. This one lasts about 0.7 seconds, and it happens rarely.",
        ],
      ],
      "Moments without a part before them play at once, as always. BEFORE.get gives them an empty list, and the loop has nothing to do.",
    ),
    quiz(
      "Would you do the same with the sound of kneading?",
      "No, it has to answer at once",
      ["Yes, then it is more exciting", "Yes, but only with steam"],
      "Whoever presses a key wants an answer at once. Only rewards may let you wait.",
      1,
    ),
  ),
  task(
    [
      "Silence is a sound, too",
      "Make everything quiet for a moment before the greatest reward.",
      "You cannot make a game louder and louder. But you can make it quiet first. After silence, even a small melody is large.",
      "Every third loaf becomes a feast: the music stops, and seven notes climb up.",
    ],
    godot(
      "Fade and wait",
      ["Script", "sound.gd", "feast"],
      "classes/class_tween.html",
      [
        [
          "Press F6, bake, and sell the third loaf. The Output says that feast is silent.",
          RUN,
        ],
        [
          "Open sound.gd. A feast gets a function of its own.",
          script("sound.gd", "hear"),
          code("5-s2", "sound.gd", '	if event == "feast"', "return"),
        ],
        [
          "Write feast. First remember how loud the music is, and let it sink to -60 in 0.15 seconds.",
          script("sound.gd", "feast"),
          code("5-s2", "sound.gd", "## Silence first", "-60.0, 0.15"),
        ],
        [
          "Wait 0.8 seconds. Then sing seven notes over two octaves, and let the music come back slowly.",
          script("sound.gd", "feast"),
          code("5-s2", "sound.gd", "create_timer(0.8)", "normal, 1.0"),
        ],
        [
          "Press F6, and sell the third loaf again.",
          RUN,
          {
            see: "The music stops, nothing for a moment, and then the notes climb up.",
          },
        ],
      ],
      "Leave the silence out, by setting 0.8 to 0. Which of the two feasts feels larger, although the notes are the same?",
      [
        [
          "The music never comes back.",
          "normal has to be read before the music sinks, and not after it.",
        ],
        [
          "The oven still hums during the silence.",
          "That is fine here, because it tells you that a loaf is inside. If you want complete silence, let the bus Room sink as well.",
        ],
      ],
      "Use this rarely. If every loaf were a feast, there would be more silence than music.",
    ),
    quiz(
      "Why does the feast come only with every third loaf?",
      "What happens all the time is no longer special",
      ["The melody needs three loaves of time", "Godot cannot do it faster"],
      "Surprise and silence only work when they are rare.",
      2,
    ),
  ),
  task(
    [
      "A beat from sixteen steps",
      "Write a rhythm as text, and let the game play it.",
      "You do not have to play an instrument to make music for a game. Most beats are a row of sixteen steps, and at each step there is a hit or there is none.",
      "Kick, clap and hat that play a calm beat for the bakery.",
    ],
    godot(
      "Step sequencer",
      ["Script", "beat.gd", "PATTERN"],
      "tutorials/audio/sync_with_audio.html",
      [
        [
          "Press F6. The bakery has lost its music. You will make your own now.",
          RUN,
        ],
        [
          "Open beat.gd. Write three sounds and their pattern. Each x is a hit, and each point is a rest.",
          script("beat.gd", "PATTERN"),
          code("6-s1", "beat.gd", "const DRUMS", "const STEP"),
        ],
        [
          "Give this player a table for many sounds, as you did with the voices.",
          script("beat.gd", "_ready"),
          code("6-s1", "beat.gd", "var voices", "get_stream_playback"),
        ],
        [
          "Count the time. Whenever a step is over, play the next one, and after 16 steps begin again.",
          script("beat.gd", "_process"),
          code("6-s1", "beat.gd", "func _process", "% 16"),
        ],
        [
          "Play all drums that have an x at this step.",
          script("beat.gd", "play_step"),
          code("6-s1", "beat.gd", "func play_step", "voices.play_stream"),
        ],
        ["Press F6.", RUN, { see: "The beat plays, again and again." }],
      ],
      'Give the kick "x...x...x...x...". This beat makes you walk. Then write one that sounds tired.',
      [
        [
          "The beat slowly gets out of time.",
          "Take STEP away from time, and do not set time to 0. Otherwise a small piece is lost at every step.",
        ],
        [
          "An error speaks of an index out of bounds.",
          "One of the patterns does not have exactly 16 characters.",
        ],
      ],
      "Steps can only begin with a new picture, so they are up to 17 milliseconds late at 60 pictures a second. For a small beat this is fine. For a game about rhythm, use a finished music file and the link above.",
    ),
    quiz(
      "Where does the clap belong in most songs with 16 steps?",
      "On steps 5 and 13, which are the second and the fourth beat",
      ["On step 1 only", "On every step"],
      "Four steps make one beat. Clap along to a song, and you will clap there, too.",
      2,
    ),
  ),
  task(
    [
      "Chords, bass and a melody",
      "Let four chords go round, and let the game find its own melody.",
      "A short piece of music gets on your nerves after ten minutes. Music with rules is never quite the same, and it still always fits.",
      "Music in four bars that goes on without a gap and never repeats exactly.",
    ],
    godot(
      "Generated music",
      ["Script", "beat.gd", "CHORDS"],
      "classes/class_audiostreamplaybackpolyphonic.html",
      [
        ["Press F6. There is a beat, but no harmony.", RUN],
        [
          "Write one chord for each bar, in half steps from C: C, A minor, F and G. Thousands of songs use these four.",
          script("beat.gd", "CHORDS"),
          code("6-s2", "beat.gd", "const NOTE", "const CHORDS"),
        ],
        [
          "Count the bars in a new variable. At the end of _process, choose the next chord after 16 steps.",
          script("beat.gd", "_process"),
          {
            code: [
              "gdscript",
              "var bar := 0\n\n		if step == 0:\n			bar = (bar + 1) % CHORDS.size()",
            ],
          },
        ],
        [
          "The bass plays the first note of the chord together with the kick, and once more at the end. On the first step, all three notes sound softly.",
          script("beat.gd", "play_step"),
          code("6-s2", "beat.gd", "	var chord: Array", "half_steps, -20)"),
        ],
        [
          "For the melody, take any note of the chord, an octave higher. In four of ten cases, leave it out. Music needs rests.",
          script("beat.gd", "play_step"),
          code("6-s2", "beat.gd", "	# The melody", "voices.play_stream"),
        ],
        [
          "Press F6, listen for four bars, and then knead along.",
          RUN,
          {
            see: "Bass and chords change with every bar, and the melody is always new.",
          },
        ],
      ],
      "Change the order of the chords, and begin with A minor. The same notes sound sadder now.",
      [
        [
          "A melody note sounds wrong.",
          "pick_random must take from chord, and not from all twelve notes.",
        ],
        [
          "The music covers the bell.",
          "Lower Volume dB of the node Music. Its parts keep their order.",
        ],
      ],
      "Kneading still uses the five notes from lesson 3. They fit above all four chords, because the whole song stays in C.",
    ),
    quiz(
      "The melody is chosen by chance. Why does it still sound good?",
      "Chance may only choose from the notes of the chord",
      ["Chance always sounds good", "The notes are very quiet"],
      "Good rules make good chance. That is true for levels, too.",
      2,
    ),
  ),
  task(
    [
      "Hear how far it is",
      "Let the oven tick, faster and higher, so that the ears know when the loaf is ready.",
      "The eyes can only be at one place. Whoever has to look at the oven all the time cannot knead. A ticking tells it without a look.",
      "An oven that you can use while you look somewhere else.",
    ],
    godot(
      "Sound as a display",
      ["Script", "sound.gd", "_process"],
      "classes/class_audiostreamplaybackpolyphonic.html#class-audiostreamplaybackpolyphonic-method-play-stream",
      [
        [
          "Press F6. Put a loaf in with S, press E for the dark screen, and guess when it is ready.",
          RUN,
        ],
        [
          "Open sound.gd, and add a tick and the time until the next one.",
          script("sound.gd"),
          {
            code: [
              "gdscript",
              'const TICK := preload("res://tick.wav")\n\nvar next_tick := 0.0',
            ],
          },
        ],
        [
          "Work out how far the loaf is. 0 is raw, 1 is ready, and 1.6 is burnt.",
          script("sound.gd", "_process"),
          code("7-s1", "sound.gd", "## Ticks faster", "return"),
        ],
        [
          "The further it is, the shorter the pause and the higher the tick.",
          script("sound.gd", "_process"),
          code("7-s1", "sound.gd", "	next_tick = 0.8", "1.0 + part"),
        ],
        [
          "Press F6, put a loaf in, and press E at once. Take the loaf out by ear.",
          RUN,
          {
            see: "The ticking gets faster, the four notes say ready, and the screen is still black.",
          },
        ],
      ],
      "Play for a minute while somebody holds a hand in front of the oven. How many loaves burn now, and how many burnt before?",
      [
        [
          "It ticks although the oven is empty.",
          "An empty oven is -1, so part is below 0. The function has to return then.",
        ],
        [
          "The ticking makes me nervous.",
          "It may, shortly before the loaf burns. If it is too much from the beginning, lower the -10.",
        ],
      ],
      "People notice changes, and not states. An even tick is forgotten after a few seconds, but one that gets faster is not.",
    ),
    quiz(
      "What else could a game tell with a sound that changes?",
      "How little air is left under water",
      ["The name of the hero", "The color of a door"],
      "Everything that slowly becomes more or less fits: air, time, distance or danger.",
      1,
    ),
  ),
  task(
    [
      "For everyone who cannot hear it",
      "Show the most important sounds as small signs, at the place where they happen.",
      "Many people play without sound: on the bus, beside a sleeping child, or because they hear little or nothing. A bell that only rings does not exist for them.",
      "A bakery that you can play completely without sound.",
    ],
    godot(
      "Captions for sounds",
      ["Script", "signs.gd", "show_sign"],
      "classes/class_label.html",
      [
        [
          "Press F6, and then M to switch the sound off. Bake a loaf. When exactly is it ready?",
          game("M"),
        ],
        [
          "Open signs.gd. Write down what can be read, and where. Only take sounds that tell something new.",
          script("signs.gd", "SIGNS"),
          code("7-s2", "signs.gd", "## What to read", "}"),
        ],
        [
          "Listen to the same signal as the sounds, and make a label for each moment in the list.",
          script("signs.gd", "show_sign"),
          code("7-s2", "signs.gd", "func _ready", "add_child"),
        ],
        [
          "Let the sign rise, stay for a moment, and fade away.",
          script("signs.gd", "show_sign"),
          code("7-s2", "signs.gd", "	var way", "queue_free"),
        ],
        [
          "Press F6, then M, and bake and sell without sound.",
          game("M"),
          { see: "Ding-dong, Plop and Ready appear where they happen." },
        ],
      ],
      "Play for two minutes with M. Did you miss a guest or a loaf? Then its sign is too small, too short, or at the wrong place.",
      [
        [
          "The signs are there, but nobody sees them.",
          "Put them where people look, and let them move at the beginning. Movement catches the eye.",
        ],
        [
          "The screen is full of words.",
          "Leave out what can be seen anyway, such as kneading.",
        ],
      ],
      "Offer a switch for these signs in your settings, or simply leave them on. Many people who hear well like them, too.",
    ),
    quiz(
      "Which sound needs no sign?",
      "Kneading, because you see the mouse doing it",
      ["The bell at the door", "The loaf that is ready"],
      "A sign is for news that only the ears would get.",
      2,
    ),
  ),
  task(
    [
      "On a small speaker",
      "Hear your game like on a phone, and save the bass.",
      "You mix with good headphones, and many people listen with a speaker as small as a coin. It cannot play deep notes. Your bass is simply not there.",
      "A key that plays the small speaker, and a bass that is understood there, too.",
    ],
    godot(
      "High-pass filter",
      ["Audio", "Master", "HighPassFilter"],
      "classes/class_audioeffecthighpassfilter.html",
      [
        [
          "Open Audio, and give Master the effect HighPassFilter. Set its Cutoff to 500 Hz. It holds back everything deep, like a small speaker.",
          "Audio ▸ Master ▸ Add Effect",
        ],
        [
          "Open phone.gd. The filter is off at first, and P switches it on and off.",
          script("phone.gd"),
          code("8-s1", "phone.gd", "var small", "visible = small"),
        ],
        [
          "Press F6, and then P. The bass is gone, and the chords have lost their ground.",
          game("P"),
        ],
        [
          "Open beat.gd. Play the note of the bass once more, softly and two octaves higher. The ear hears both as one note.",
          script("beat.gd", "play_step"),
          code("8-s1", "beat.gd", "		# The same note", "- 12, -14)"),
        ],
        [
          "Press F6, and switch with P back and forth.",
          game("P"),
          {
            see: "On the small speaker you can follow the bass, and on the large one it is still deep.",
          },
        ],
      ],
      "Play your game on a real phone, or on the speaker of a laptop. Can you hear every signal from lesson 2?",
      [
        [
          "It sounds thin, although P is off.",
          "_ready has to switch the filter off. It is the second effect of Master, and its number is 1, because counting begins at 0.",
        ],
        [
          "The bars at the top still show the deep pitches.",
          "The analyzer comes before the filter. It shows what your game plays, and your ears hear what the small speaker leaves over.",
        ],
      ],
      "The note of the bass vibrates 65 times a second. Small speakers often begin only at about 500. Take away P and phone.gd before you publish, or keep them as a secret.",
    ),
    quiz(
      "An important warning in your game is a very deep rumble. What is the problem?",
      "On a phone, nobody hears it",
      ["It is too long", "It needs too much memory"],
      "Signals belong into the middle, where every speaker can play them.",
      1,
    ),
  ),
  task(
    [
      "The last check",
      "Let a program listen to all sounds before the players do, and repair what it finds.",
      "One wrong file is easily forgotten between fifty others: too quiet, or with a pause at the beginning. Nobody listens to all of them before every new version. A program does.",
      "A list that says good four times, and a finished bakery.",
    ],
    godot(
      "Sound check",
      ["Script", "check.gd", "look_at"],
      "classes/class_audiostreamplayback.html",
      [
        [
          "Press F6, and use the oven. Something is wrong with two sounds, but what?",
          RUN,
        ],
        [
          "Open check.gd. With C, it goes through the whole list from lesson 1.",
          script("check.gd", "_unhandled_key_input"),
          code("8-s2", "check.gd", "func _unhandled_key_input", "print("),
        ],
        [
          "Let a sound play into a list of numbers, without hearing it. Look for the loudest number, and for the place where the sound begins.",
          script("check.gd", "look_at"),
          code("8-s2", "check.gd", "func look_at", "begins = i"),
        ],
        [
          "Say what is wrong. Below 0.2 it is too quiet, and after 0.05 seconds it is too late.",
          script("check.gd", "look_at"),
          code("8-s2", "check.gd", "	if begins < 0 or top", 'return "good"'),
        ],
        [
          "Press F6, and then C. Read the Output.",
          "Output",
          { see: "The oven is too quiet, and burnt comes too late." },
        ],
        [
          "Select door.wav, switch on Normalize in the tab Import, and press Reimport. For burnt.wav, switch on Trim and reimport it, too.",
          file("door.wav"),
        ],
        [
          "Press F6, and then C again. After that, play a whole night.",
          "Output",
          { see: "Four times good." },
        ],
      ],
      "Play your game once with E and once with M. If it works without the picture and also without the sound, you have done it.",
      [
        [
          "All sounds are too late.",
          "The 0.02 is too small, and a soft noise counts as the beginning. Try 0.05.",
        ],
        [
          "Normalize makes one sound too loud in the game.",
          "It brings the file to full strength. Lower it with QUIETER, as in lesson 2.",
        ],
      ],
      "A program finds what can be measured. Whether a sound is beautiful, and whether it fits, only ears can tell.",
    ),
    quiz(
      "A sound begins 0.3 seconds after the click. What do players say?",
      "The game reacts slowly",
      ["The sound is too quiet", "Nothing, nobody notices"],
      "A late sound makes the whole game feel late, even if the picture is fast.",
      1,
    ),
  ),
];
export default Object.fromEntries(
  Array.from({ length: 8 }, (_, n) => [
    `game-audio-basics-${n + 1}`,
    { ...tasks[2 * n], second: tasks[2 * n + 1] },
  ]),
);
