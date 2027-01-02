// Tutorials: Rhythm Game in Godot. Shorthand is documented in common.mjs and kit.mjs.
// Every step was done in Godot 4.8 on 2 January 2027 and filmed (scripts/videos/godot).
// The videos show the same steps in the same order. They have no sound.
import { lessonsOf, quiz } from "./code-lessons.mjs";
import * as c from "./frogs.mjs";
import { CLASS, guide, kit, RUN, script, tree } from "./kit.mjs";

const { code, task } = kit(
  c,
  "You know variables, functions and arrays, for example from GDScript for Beginners",
);
const silent = "The video has no sound. Run the project to hear the song.";

const tasks = [
  task(
    [
      "The clock is the song",
      "Ask the song for its time, and count the beats.",
      "A tenth of a second decides in a rhythm game. A clock of your own drifts away from the music, and then every hit feels wrong.",
      "Beat 1, beat 2, beat 3 …",
    ],
    guide(
      "get_playback_position",
      ["Script", "song.gd", "_process"],
      "tutorials/audio/sync_with_audio.html",
      [
        ["Select Song, and attach a script.", tree("Main", "Song")],
        [
          "Ask for the position. Add the time since the last mix, and take away the way to the speaker.",
          script("song.gd", "_process"),
          code("1-s1", "song.gd", "var heard", "maxf"),
        ],
        [
          "Count the beats, and run the scene.",
          RUN,
          { see: "Two beats in each second" },
        ],
      ],
      "Clap with the song for a whole minute. Does the output still count with you at the end?",
      [
        [
          "The time jumps in small steps.",
          "get_time_since_last_mix is missing. The sound card works in packets.",
        ],
        [
          "A beat comes two times.",
          "The time went back a little. Keep the larger one with maxf.",
        ],
      ],
      silent,
    ),
    quiz(
      "Why not simply add delta to a clock?",
      "It would drift away from the song",
      ["delta is not allowed in _process", "The song would play faster"],
      "The sound has its own clock, and players hear the sound.",
      1,
    ),
  ),
  task(
    [
      "A pond that dances",
      "Send a signal on each beat, and let the frogs move with it.",
      "When the whole picture moves with the music, players feel the beat before they press the first key.",
      "Four frogs that bob up and down.",
    ],
    guide(
      "beat",
      ["Script", "main.gd", "dance"],
      CLASS + "tween.html",
      [
        [
          "In song.gd, send a signal instead of printing.",
          script("song.gd"),
          code("1-s2", "song.gd", "beat.emit"),
        ],
        [
          "Attach a script to Main. Press the frogs flat on each beat, and more on the first of four.",
          script("main.gd", "dance"),
          code("1-s2", "main.gd", "func dance", "create_tween"),
        ],
        ["Run the scene, and nod along.", RUN],
      ],
      "Let the moon move, too, but only on each fourth beat.",
      [
        [
          "The frogs get flatter and flatter.",
          "Set the scale on each beat, and do not multiply it.",
        ],
        [
          "They move after the beat.",
          "The strong picture has to come on the beat, and the soft way back after it.",
        ],
      ],
      silent,
    ),
    quiz(
      "What does number % 4 == 0 mean?",
      "It is the first of four beats",
      ["Four beats are over in total", "Each beat counts four times"],
      "Beats 0, 4, 8 and so on.",
      2,
    ),
  ),
  task(
    [
      "A song as a text",
      "Turn letters into notes with a time and a lane.",
      "You will change a song a hundred times until it feels right. This is much faster in a text that you can read like music.",
      "40 notes out of twelve short rows.",
    ],
    guide(
      "read",
      ["Script", "chart.gd", "read"],
      CLASS + "string.html",
      [
        [
          "Look at EASY. Eight letters are four beats, and a dot is a rest.",
          script("chart.gd", "EASY"),
          code("2-s1", "chart.gd", "const EASY", "]"),
        ],
        [
          "Write read. The place of a letter gives the time, and the letter gives the lane.",
          script("chart.gd", "read"),
          code("2-s1", "chart.gd", "static func read", "return notes"),
        ],
        ["Read it in main.gd, and run the scene.", RUN, { see: "40 notes" }],
      ],
      "Write one row that only uses D and K. How does it feel in your hands?",
      [
        [
          "All notes come too late from one row on.",
          "One of the rows before has more or fewer than eight letters.",
        ],
        ["A letter is not found.", "find is strict: d is not the same as D."],
      ],
    ),
    quiz(
      "A D stands at place 20, and half a beat is 0.25 seconds. When does the note come?",
      "After 5 seconds",
      ["After 20 seconds", "After 2.5 seconds"],
      "20 times 0.25 is 5.",
      2,
    ),
  ),
  task(
    [
      "Fireflies",
      "Draw each note where it has to be right now.",
      "If you move notes step by step, small mistakes add up. If you work out the place from the time, there is nothing that can go wrong.",
      "Lights that reach the line on the beat.",
    ],
    guide(
      "_draw",
      ["Script", "notes.gd", "_draw"],
      "tutorials/2d/custom_drawing_in_2d.html",
      [
        ["Attach a script to Notes.", tree("Main", "Notes")],
        [
          "Work out the place from the time that is left, and draw a circle there.",
          script("notes.gd", "_draw"),
          code("2-s2", "notes.gd", "var place", "draw_circle"),
        ],
        [
          "In main.gd, give the list and the time.",
          script("main.gd", "_process"),
          code("2-s2", "main.gd", "$Notes.now"),
        ],
        ["Run the scene.", RUN],
      ],
      "Change SPEED to 400. Is the game harder now, or only different?",
      [
        [
          "The fireflies come from below.",
          "The place is LINE minus the way that is left. Look at the sign.",
        ],
        ["Nothing moves.", "queue_redraw has to be called in each picture."],
      ],
    ),
    quiz(
      "The computer was busy for a moment. Where is a firefly afterwards?",
      "Exactly where it belongs",
      ["A little too high", "Back at the top"],
      "Its place depends only on the time of the song.",
      1,
    ),
  ),
  task(
    [
      "Four voices",
      "Let each key open the mouth of its frog.",
      "Before anything is judged, pressing must feel good. The answer has to come in the same moment.",
      "A choir below your fingers.",
    ],
    guide(
      "_unhandled_key_input",
      ["Script", "main.gd", "_unhandled_key_input"],
      "tutorials/inputs/inputevent.html",
      [
        [
          "In main.gd, find the frog of a key. Change its picture when the key goes down, and back when it goes up.",
          script("main.gd", "_unhandled_key_input"),
          code("3-s1", "main.gd", "func _unhandled_key_input", "frog.texture"),
        ],
        [
          "Leave out echo. It comes again and again while a key stays down.",
          script("main.gd", "_unhandled_key_input"),
          code("3-s1", "main.gd", "if event.echo", "return"),
        ],
        ["Run the scene, and play with the keys.", RUN],
      ],
      "Which four keys would you take for one hand? Try them for a whole song.",
      [
        [
          "On another keyboard, the keys lie somewhere else.",
          "keycode means the letter. physical_keycode means the place on the keyboard.",
        ],
        [
          "A frog keeps its mouth open.",
          "Change the picture in both cases, for pressed and for released.",
        ],
      ],
    ),
    quiz(
      "Why is the key read in an event, and not in _process?",
      "The event tells of each press, also of a very short one",
      ["_process cannot read keys", "Events are drawn in front"],
      "Between two pictures, a fast finger can press and let go.",
      3,
    ),
  ),
  task(
    [
      "Caught",
      "Find the next note of a lane, and catch it when it is near enough.",
      "Nobody hits the exact moment. A small window before and after makes the game fair, and still asks for care.",
      "The firefly disappears on the line.",
    ],
    guide(
      "hit",
      ["Script", "main.gd", "hit"],
      "tutorials/scripting/gdscript/gdscript_basics.html",
      [
        [
          "In main.gd, write hit. Look only at the first note of this lane that is still coming.",
          script("main.gd", "hit"),
          code("3-s2", "main.gd", "func hit", "return"),
        ],
        [
          "Compare the time of the song with the time of the note. GOOD is the window.",
          script("main.gd", "GOOD"),
          code("3-s2", "main.gd", "const GOOD"),
        ],
        ["Run the scene, and catch some.", RUN],
      ],
      "Set GOOD to 0.05, and then to 0.3. When is it unfair, and when is it boring?",
      [
        [
          "One press catches two fireflies.",
          "return has to come after the first one.",
        ],
        [
          "Nothing can be caught any more after a miss.",
          "The missed note is still the first one. The next task takes care of it.",
        ],
      ],
    ),
    quiz(
      "error is -0.04. What does this mean?",
      "The key came a little too early",
      ["The key came a little too late", "The wrong key was pressed"],
      "The song has not reached the note yet.",
      1,
    ),
  ),
  task(
    [
      "Perfect, early, late",
      "Tell the player how good a hit was.",
      "Early and late are not scolding. They tell your hands what to do the next time.",
      "Perfect!",
    ],
    guide(
      "praise",
      ["Script", "main.gd", "praise"],
      "tutorials/scripting/gdscript/gdscript_basics.html",
      [
        [
          "In main.gd, write praise. Less than 50 milliseconds is perfect.",
          script("main.gd", "praise"),
          code("4-s1", "main.gd", "func praise", "Late"),
        ],
        [
          "Write say. The word appears at once, and fades away.",
          script("main.gd", "say"),
          code("4-s1", "main.gd", "func say", "create_tween"),
        ],
        ["Run the scene, and watch the words.", RUN],
      ],
      "Cover the words with your hand, and play. Can you feel whether you were early?",
      [
        [
          "The word disappears too soon when I hit fast.",
          "An older tween is still running. Keep it in a variable, and stop it with kill.",
        ],
        [
          "I never get Perfect.",
          "Perhaps your speaker is late. Lesson 7 measures it.",
        ],
      ],
    ),
    quiz(
      "What is the use of “Late” compared with “Good”?",
      "Players know what to change",
      ["It is shorter", "It sounds stricter"],
      "Good feedback shows the way.",
      1,
    ),
  ),
  task(
    [
      "Too late",
      "Mark notes that nobody has caught.",
      "A missed note has to end. Otherwise it blocks the lane, and the next press goes to the wrong one.",
      "A grey light that sinks into the water.",
    ],
    guide(
      "missed",
      ["Script", "main.gd", "_process"],
      "tutorials/scripting/gdscript/gdscript_basics.html",
      [
        [
          "In main.gd, look for notes whose window is over.",
          script("main.gd", "_process"),
          code("4-s2", "main.gd", "for note in $Notes.list", "miss()"),
        ],
        [
          "In notes.gd, draw missed ones in grey.",
          script("notes.gd", "_draw"),
          code("4-s2", "notes.gd", "var color"),
        ],
        ["Run the scene, and leave out some notes.", RUN],
      ],
      "Should a wrong key cost something, too? Play both ways, and decide.",
      [
        [
          "A note is missed before I can press.",
          "Compare with note.time + GOOD, and not with note.time.",
        ],
        [
          "Miss appears again and again for one note.",
          "Change its state first, so that it is counted only once.",
        ],
      ],
    ),
    quiz(
      "Why does a missed note stay visible?",
      "Players see what they have missed",
      ["It can still be caught later", "Deleting would stop the song"],
      "It falls on in grey, and then it is gone.",
      2,
    ),
  ),
  task(
    [
      "In a row",
      "Count points, and more of them for many hits in a row.",
      "One hit is easy. Twenty without a mistake are exciting, and with each one there is more to lose.",
      "30 in a row.",
    ],
    guide(
      "combo",
      ["Script", "main.gd", "praise"],
      "tutorials/scripting/gdscript/gdscript_basics.html",
      [
        [
          "In main.gd, count the row, and multiply the points.",
          script("main.gd", "praise"),
          code("5-s1", "main.gd", "combo += 1", "show_score"),
        ],
        [
          "A miss ends the row.",
          script("main.gd", "miss"),
          code("5-s1", "main.gd", "func miss", "show_score"),
        ],
        ["Run the scene, and try to get ten in a row.", RUN],
      ],
      "Work out on paper: how many points does a perfect song with 40 notes bring?",
      [
        ["The points grow without end.", "mini keeps the factor at 4."],
        [
          "Godot warns about a division.",
          "combo / 10 cuts off the rest, and this is what we want here.",
        ],
      ],
    ),
    quiz(
      "You have 25 in a row. How much does the next perfect hit bring?",
      "300 points",
      ["100 points", "2,600 points"],
      "1 + 26 / 10 is 3, and 3 times 100 is 300.",
      2,
    ),
  ),
  task(
    [
      "Sparks",
      "Answer each hit with sparks and a jump.",
      "Ears hear the hit, and eyes should see it. Both together in the same moment feel like an instrument.",
      "A frog that jumps for joy.",
    ],
    guide(
      "restart",
      ["Script", "main.gd", "praise"],
      CLASS + "cpuparticles2d.html",
      [
        [
          "In main.gd, let the sparks of this frog fly, and let it jump.",
          script("main.gd", "praise"),
          code("5-s2", "main.gd", "restart()", "474.0"),
        ],
        [
          "Give a perfect hit a higher jump.",
          script("main.gd", "praise"),
          code("5-s2", "main.gd", "450.0 if perfect"),
        ],
        ["Run the scene.", RUN],
      ],
      "Make everything twice as large, and then half as large. Where is the picture still easy to read?",
      [
        [
          "The sparks come only once.",
          "one_shot is on, so call restart for each hit.",
        ],
        [
          "The frog ends up in the air.",
          "The jump has to end at a fixed place, and not at the place where it began.",
        ],
      ],
    ),
    quiz(
      "What must effects never do in a rhythm game?",
      "Cover the next notes",
      ["Come with the beat", "Differ from hit to hit"],
      "Players look ahead. This part of the picture has to stay clear.",
      1,
    ),
  ),
  task(
    [
      "The mood of the pond",
      "Let the picture show how the song goes, and end it when nobody sings.",
      "A bar with numbers must be read. Light is felt, also by somebody who only looks at the notes.",
      "“The pond falls asleep.”",
    ],
    guide(
      "change_mood",
      ["Script", "main.gd", "change_mood"],
      CLASS + "canvasmodulate.html",
      [
        [
          "In main.gd, write change_mood. Light gets darker with each miss.",
          script("main.gd", "change_mood"),
          code("6-s1", "main.gd", "func change_mood", "set_process"),
        ],
        [
          "Call it for each hit and each miss. A miss costs more.",
          script("main.gd", "miss"),
          code("6-s1", "main.gd", "change_mood(-0.1)"),
        ],
        ["Run the scene, and press nothing.", RUN],
      ],
      "Some games let you sing to the end, whatever happens. Who would like this, and why?",
      [
        ["The mood gets better than 1.", "clampf keeps it between 0 and 1."],
        [
          "It is so dark that nobody can play.",
          "Begin the color at a dark blue, and not at black.",
        ],
      ],
    ),
    quiz(
      "A hit gives 0.04, and a miss costs 0.1. How many hits make one miss good again?",
      "Three",
      ["One", "Ten"],
      "Three hits bring 0.12.",
      2,
    ),
  ),
  task(
    [
      "Hold it",
      "Add long notes that want to be held.",
      "Short notes are for fingers that jump. Long ones bring rest, and make singers out of drummers.",
      "A light with a tail.",
    ],
    guide(
      "held",
      ["Script", "main.gd", "let_go"],
      "tutorials/scripting/gdscript/gdscript_basics.html",
      [
        [
          "In chart.gd, let each = make the last note longer. In notes.gd, draw the tail.",
          script("chart.gd", "read"),
          code("6-s2", "chart.gd", 'elif all[i] == "="', "length"),
        ],
        [
          "In main.gd, write let_go. Who lets go too early has missed the note.",
          script("main.gd", "let_go"),
          code("6-s2", "main.gd", "func let_go", "end_hold(note)"),
        ],
        ["Run the scene, and hold the long ones.", RUN],
      ],
      "Write a row in which one hand holds, while the other one plays. You need a second row of letters for it. How would you read both?",
      [
        [
          "The tail stays when the note is over.",
          "_process has to end a note that is held until its time is over.",
        ],
        ["Error in the first row.", "A = needs a note before it."],
      ],
    ),
    quiz(
      "D==. is in the text. How long is the note, with half a beat for each sign?",
      "One beat",
      ["Three beats", "Two beats"],
      "Two signs = are two halves.",
      2,
    ),
  ),
  task(
    [
      "Three, two, one",
      "Count the song in, and stop it with P.",
      "Nobody can sing from zero. Four beats before the first sound put your fingers into the right speed.",
      "4, 3, 2, 1 …",
    ],
    guide(
      "start",
      ["Script", "song.gd", "start"],
      CLASS + "audiostreamplayer.html",
      [
        [
          "In song.gd, begin two seconds before zero, and play when zero comes.",
          script("song.gd", "_process"),
          code("7-s1", "song.gd", "if not playing and now < 0.0", "play()"),
        ],
        [
          "In main.gd, show negative beats as numbers, and let P stop song and time.",
          script("main.gd", "command"),
          code("7-s1", "main.gd", "if key == KEY_P", "Count.text"),
        ],
        ["Run the scene, and press P in the middle.", RUN],
      ],
      "After a pause, the song goes on at once. Add a short count there, too.",
      [
        [
          "The pause does nothing while the numbers count.",
          "stream_paused has no effect before the song plays. Keep a variable of your own.",
        ],
        [
          "The first notes come without a warning.",
          "Start the time before zero, so that they can fall from the top.",
        ],
      ],
      "Our test player found the first mistake: the pause worked in the song, but not before it.",
    ),
    quiz(
      "now is -1.0, and a beat is 0.5 seconds. Which number is on the screen?",
      "2",
      ["1", "-1"],
      "Two beats are left until the song begins.",
      1,
    ),
  ),
  task(
    [
      "When the speaker is late",
      "Measure how late a player is, and take it into account.",
      "Wireless headphones can be a fifth of a second late. Without a correction, your game is unfair, and nobody knows why.",
      "From “Late” to “Perfect!” with one key.",
    ],
    guide(
      "offset",
      ["Script", "song.gd", "offset"],
      "tutorials/audio/sync_with_audio.html",
      [
        [
          "In main.gd, collect the error of each hit, and work out the average.",
          script("main.gd", "average"),
          code("7-s2", "main.gd", "func average", "return"),
        ],
        [
          "C takes the average away from offset, and song.gd adds offset to its time.",
          script("song.gd", "_process"),
          code("7-s2", "song.gd", "heard -= AudioServer"),
        ],
        ["Run the scene, sing ten notes, and press C.", RUN],
      ],
      "Measure your speaker and your headphones. How large is the difference?",
      [
        [
          "After C, everything is worse.",
          "The sign is wrong. Somebody who is late needs a clock that goes behind, so take the average away.",
        ],
        [
          "The number jumps a lot.",
          "Use more hits. An average of two says nothing.",
        ],
      ],
      "We made exactly this mistake with the sign at first. A program that always pressed 80 milliseconds late showed it. After the correction, it got the best grade.",
    ),
    quiz(
      "A player is late by 60 milliseconds on average, but each hit is very regular. What is the likely reason?",
      "The sound reaches them late",
      ["They cannot keep the beat", "The song is too fast"],
      "Regular mistakes come from the device, and random ones from the hands.",
      1,
    ),
  ),
  task(
    [
      "Write a song with your fingers",
      "Record what you play, and turn it into rows of letters.",
      "The best patterns are not thought up. They come from hands that move with the music.",
      "Your own rows in the output.",
    ],
    guide(
      "write",
      ["Script", "chart.gd", "write"],
      CLASS + "string.html",
      [
        [
          "In chart.gd, write write. It puts each note onto the nearest half beat.",
          script("chart.gd", "write"),
          code("8-s1", "chart.gd", "static func write", "return rows"),
        ],
        [
          "In main.gd, let R begin a recording. While it runs, keys are kept, and not judged.",
          script("main.gd", "_unhandled_key_input"),
          code("8-s1", "main.gd", "if recording:", "hit(lane)"),
        ],
        [
          "Run the scene, press R, and sing. Afterwards, sing it again with the fireflies.",
          RUN,
        ],
      ],
      "Copy your rows into chart.gd as HARD, and let somebody else play them.",
      [
        [
          "Two notes become one.",
          "They were on the same half beat. Use smaller steps, such as a quarter.",
        ],
        [
          "My recording feels too hard.",
          "This is usual. You know it already, and others do not. Take away each third note.",
        ],
      ],
    ),
    quiz(
      "A key was pressed at 1.49 seconds, and half a beat is 0.25. Where is the note put?",
      "At 1.5 seconds",
      ["At 1.25 seconds", "At 1.49 seconds"],
      "roundi takes the nearest step.",
      1,
    ),
  ),
  task(
    [
      "A letter at the end",
      "Show a grade, and keep the best result.",
      "“Once more” is the best thing that somebody can say about your game. A letter that is almost an S makes them say it.",
      "S",
    ],
    guide(
      "finish",
      ["Script", "main.gd", "finish"],
      "tutorials/io/saving_games.html",
      [
        [
          "In main.gd, turn the hits into a part of all notes, and the part into a letter.",
          script("main.gd", "finish"),
          code("8-s2", "main.gd", "var part: float", '"C"'),
        ],
        [
          "Keep the best score in a file.",
          script("main.gd", "finish"),
          code("8-s2", "main.gd", "var best := 0", "store_string"),
        ],
        ["Run the scene, and sing the whole song.", RUN],
      ],
      "Play three times. Do you get better? If not, what does the game not tell you?",
      [
        [
          "After falling asleep, nothing can be pressed any more.",
          "This needs the same end as the song. Call finish there, too.",
        ],
        [
          "Everybody gets an S.",
          "Move the borders. An S should be rare, and a B friendly.",
        ],
      ],
      "We let a program play the whole song: in time, always late, and without some notes. It got an S, a C and a B.",
    ),
    quiz(
      "40 notes: 30 perfect, 4 good and 6 missed. Which part is it?",
      "80 percent",
      ["85 percent", "75 percent"],
      "30 and 4 halves are 32, and 32 of 40 are 80 percent.",
      1,
    ),
  ),
];

export default lessonsOf("rhythm-game-in-godot", tasks);
