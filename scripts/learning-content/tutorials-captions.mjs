// Tutorials: Subtitles in Godot. Shorthand is documented in common.mjs, and `second`
// is the other task of a lesson. Every step was done in Godot 4.8 on 27 December 2026
// and filmed (scripts/videos/godot). The videos show the same steps in the same order.
import * as c from "./captions.mjs";

const D = "https://docs.godotengine.org/en/stable/";
const of = (lang) => (text) => ({
  code: [lang, text.replace(/^\n+/, "").trimEnd()],
});
const gd = of("gdscript");
/** A part of a script, from one text to the line before another one. */
const from = (text, first, last) => {
  const start = text.indexOf(first);
  const end = last ? text.indexOf(last, start + first.length) : text.length;
  if (start < 0 || end < 0) throw Error("Not in the script: " + first);
  return text.slice(start, end);
};
const RUN = "Run bar ▸ Run Current Scene (F6)";
const inspector = (path) => "Inspector ▸ " + path;
const pre = [
  "Godot 4.3 or newer, with the project of this task. You can download it above the steps",
];
const heard = [
  ...pre,
  "The voices speak a language that does not exist. So you need the subtitles, as many of your players do",
];
const godot = (name, at, docs, steps, check, mistakes, more = {}) => ({
  ...{ name, at: [at], panel: at[0], docs, steps, check, mistakes },
  ...more,
});
const quiz = (question, right, wrong, why, place = 2) => [
  "choice",
  question,
  [right, ...wrong],
  0,
  why,
  place,
];
const editor = { panel: "Script editor" };

const course = {
  "subtitles-in-godot-1": {
    task: "Design a subtitle box",
    goal: "Show a line of dialogue in large letters on a dark box.",
    why: "Many people play far away from the screen, in bright light or without sound. Small white letters on a bright picture help nobody.",
    result: "A subtitle that can be read on every picture.",
    pre,
    godot: godot(
      "PanelContainer with a Label",
      ["Inspector", "Theme Overrides"],
      D + "classes/class_styleboxflat.html",
      [
        [
          "Press F6 and try to read the text from two metres away.",
          RUN,
          { see: "Tiny letters without a background." },
        ],
        [
          "Select Text and set Font Size to 28.",
          inspector("Theme Overrides ▸ Font Sizes"),
        ],
        [
          "Select Box and give Panel a new StyleBoxFlat.",
          inspector("Theme Overrides ▸ Styles ▸ Panel"),
        ],
        [
          "Set BG Color to 000000bf. The last two characters are the strength: 00 is invisible and ff is solid.",
          inspector("Panel ▸ BG Color"),
        ],
        [
          "Set Left and Right to 18, and Top and Bottom to 10.",
          inspector("Panel ▸ Content Margins"),
        ],
        ["Press F6 again.", RUN, { see: "Large letters on a dark box." }],
      ],
      "You can read the line from two metres away, and still see the picture around it.",
      [
        [
          "The box grows out of the window at the bottom.",
          "Set Grow Vertical of Box to Begin, so that a second line makes it grow upwards.",
        ],
        [
          "The text moves with the camera.",
          "Put the box into a CanvasLayer, as in this project.",
        ],
      ],
      {
        notes:
          "28 is meant for a window that is 540 high. As a rule, take a font size of about one twentieth of the height.",
      },
    ),
    q: quiz(
      "Why do subtitles get a dark box?",
      "So that they can be read on bright and dark pictures",
      ["So that the game runs faster", "So that the text can be translated"],
      "You do not know what will be behind the text. The box makes the contrast the same everywhere.",
    ),
    second: {
      task: "Show a line with its voice",
      goal: "Let the box appear when a voice begins, and vanish when it ends.",
      why: "Subtitles belong to the voice. When they come too early they spoil the joke, and when they stay too long they confuse.",
      result: "A dialogue of four lines, spoken and written.",
      pre: heard,
      godot: godot(
        "Text and voice",
        ["Script", "main.gd"],
        D + "classes/class_audiostreamplayer.html",
        [
          [
            "Press F6 and listen.",
            RUN,
            { see: "Two voices, but not a single word." },
          ],
          [
            "Open main.gd. Each line has its text, but say only plays the voice.",
            "FileSystem ▸ main.gd",
          ],
          [
            "Write the text into the label and show the box, before the voice begins.",
            "Script ▸ main.gd ▸ say",
            gd(from(c.shownTalk, "	$Subtitles/Box/Text.text", "	$Voice.stream")),
          ],
          [
            "Hide the box after the voice.",
            "Script ▸ main.gd ▸ say",
            gd("	$Subtitles/Box.visible = false"),
          ],
          [
            "Press F6 again.",
            RUN,
            { see: "Each line appears with its voice, with a short gap." },
          ],
        ],
        "The box is gone between two lines and after the last one.",
        [
          [
            "All lines appear at once.",
            "Write await in front of say(line). Otherwise the loop does not wait.",
          ],
          [
            "The box stays empty.",
            "Set the text before you show the box, and check the path $Subtitles/Box/Text.",
          ],
        ],
        editor,
      ),
      q: quiz(
        "What does await $Voice.finished do?",
        "It waits in this function until the voice is over",
        [
          "It stops the whole game until the voice is over",
          "It ends the voice at once",
        ],
        "Only this function waits. The rest of the game goes on.",
        1,
      ),
    },
  },
  "subtitles-in-godot-2": {
    task: "Tell who is speaking",
    goal: "Write the name in front of each line, and give every speaker a color.",
    why: "Who does not hear the voices cannot tell them apart. Without a name, a dialogue is only a row of sentences.",
    result: "Mira in yellow and Blob in green, each with a name.",
    pre: heard,
    godot: godot(
      "Speaker names",
      ["Script", "main.gd"],
      D + "tutorials/scripting/gdscript/gdscript_format_string.html",
      [
        [
          "Press F6 and read.",
          RUN,
          { see: "Every word, but not who says it." },
        ],
        [
          "Open main.gd and give each speaker a color.",
          "Script ▸ main.gd",
          gd(from(c.namedTalk, "const COLORS", "\nfunc _ready")),
        ],
        [
          "Write the name before the text, and use the color of the speaker.",
          "Script ▸ main.gd ▸ say",
          gd(
            from(
              c.namedTalk,
              "	$Subtitles/Box/Text.text",
              "	$Subtitles/Box.visible = true",
            ),
          ),
        ],
        ["Press F6 again.", RUN, { see: "Mira: Did you hear that?" }],
      ],
      "You can follow the dialogue with the sound switched off.",
      [
        [
          "The game stops with Invalid access.",
          "Every name in LINES needs a color in COLORS, written in exactly the same way.",
        ],
        [
          "The colors are hard to read.",
          "Use light colors on the dark box. Dark red and dark blue nearly disappear.",
        ],
      ],
      editor,
    ),
    q: quiz(
      "Why is a color alone not enough to tell who speaks?",
      "Some people cannot tell certain colors apart",
      ["Labels can have only one color", "Colors make the text slower to read"],
      "About one in twelve men has difficulty telling red and green apart. A name works for everybody.",
    ),
    second: {
      task: "Give enough time to read",
      goal: "Keep every line on the screen as long as its text needs.",
      why: "A voice can be faster than the eye, and some lines have no voice at all.",
      result:
        "Lines that stay for at least one second and as long as they take to read.",
      pre: heard,
      godot: godot(
        "Reading time",
        ["Script", "main.gd"],
        D + "classes/class_audiostream.html",
        [
          [
            "Press F6 and watch closely.",
            RUN,
            {
              see: "Run! vanishes at once, and the next line is never readable.",
            },
          ],
          [
            "Open main.gd. The box waits only for the voice, and the second line has none.",
            "Script ▸ main.gd ▸ say",
          ],
          [
            "Calculate the time for reading: one second, and one more for every 15 letters.",
            "Script ▸ main.gd ▸ say",
            gd(from(c.calmTalk, "	var time: float", "	if line.voice")),
          ],
          [
            "With a voice, take the longer time. Then wait for it, instead of the voice.",
            "Script ▸ main.gd ▸ say",
            gd(
              from(
                c.calmTalk,
                "	if line.voice",
                "	$Subtitles/Box.visible = false",
              ),
            ),
          ],
          [
            "Press F6 again and read along.",
            RUN,
            { see: "The long line stays for about six seconds." },
          ],
        ],
        "You finish each line before it vanishes, without waiting for long.",
        [
          [
            "The dialogue feels slow.",
            "Do not raise the time for all lines. Shorten the text instead.",
          ],
          [
            "The voice is cut off.",
            "Use maxf and not minf. The longer time has to win.",
          ],
        ],
        editor,
      ),
      q: quiz(
        "A voice needs 0.4 seconds and its text 1.3 seconds. How long should the line stay?",
        "1.3 seconds",
        ["0.4 seconds", "1.7 seconds"],
        "The longer one of both times counts. They run at the same moment, so nobody adds them.",
        1,
      ),
    },
  },
  "subtitles-in-godot-3": {
    task: "Read a dialogue from JSON",
    goal: "Move all lines out of the script into a file of their own.",
    why: "Writers, translators and voice actors work with texts, not with code. One file for all of them prevents mistakes.",
    result: "The same dialogue, which anybody can change in a text editor.",
    pre: heard,
    godot: godot(
      "JSON file",
      ["Script", "main.gd"],
      D + "classes/class_json.html",
      [
        [
          "Open main.gd. The dialogue lies in the middle of the code.",
          "FileSystem ▸ main.gd",
        ],
        [
          "Replace LINES by the content of dialogue.json, and use lines in the loop.",
          "Script ▸ main.gd",
          gd('var lines: Array = preload("res://dialogue.json").data'),
        ],
        [
          "The file has only the name of each voice, so load it by its name.",
          "Script ▸ main.gd ▸ say",
          gd(from(c.fileTalk, "	$Voice.stream", "	$Voice.play()")),
        ],
        ["Press F6.", RUN, { see: "The same dialogue as before." }],
      ],
      "Change a word in dialogue.json. The game shows it without a change of the script.",
      [
        [
          "Godot says that the file cannot be read.",
          "JSON is strict: double quotes around every text, and no comma after the last entry.",
        ],
        [
          "One voice is missing.",
          "The name in the file must be the name of the sound without .wav.",
        ],
      ],
      {
        ...editor,
        code: [
          "json",
          `[
  { "who": "Mira", "text": "Did you hear that?", "voice": "line1" },
  { "who": "Blob", "text": "That was only the wind.", "voice": "line2" }
]`,
        ],
      },
    ),
    q: quiz(
      "What is the greatest advantage of a dialogue in its own file?",
      "Texts can be changed without touching the code",
      ["The voices become louder", "The file needs no quotes"],
      "It also makes it easy to count words, to check spelling and to translate.",
    ),
    second: {
      task: "Play an SRT file",
      goal: "Read the times and texts of an SRT file, and show them with a long recording.",
      why: "SRT is what video editors, translators and speech programs hand over. Your game should be able to use it as it is.",
      result: "A message on the radio with four subtitles from a file.",
      pre: heard,
      godot: godot(
        "SRT reader",
        ["Script", "main.gd"],
        D + "classes/class_fileaccess.html",
        [
          [
            "Press F6 and listen to the radio.",
            RUN,
            { see: "One long recording, without words." },
          ],
          [
            "Turn hours, minutes and seconds into one number. The comma has to become a dot.",
            "Script ▸ main.gd",
            gd(from(c.srtReads, "func seconds")),
          ],
          [
            "Cut the file at its empty lines. In each block, line 1 is the number, line 2 has the times, and the rest is the text.",
            "Script ▸ main.gd ▸ read_file",
            gd(from(c.srtReads, "func read_file", "\nfunc seconds")),
          ],
          [
            "Press F6 again.",
            RUN,
            { see: "Four subtitles, each exactly with its sentence." },
          ],
        ],
        "The box is empty in the pauses, and it shows two lines where the file has two.",
        [
          [
            "Godot stops with Out of bounds.",
            "The file has more than one empty line in a row, or an empty line inside a text.",
          ],
          ["Letters with accents look broken.", "Save the file as UTF-8."],
          [
            "It works in the editor but not in the exported game.",
            "Godot does not export unknown files. Add *.srt in Project ▸ Export ▸ Resources ▸ Filters to export non-resource files.",
          ],
        ],
        {
          ...editor,
          code: ["text", c.srt.split("\n\n").slice(0, 2).join("\n\n")],
        },
      ),
      q: quiz(
        "What does 00:00:04,000 --> 00:00:06,200 mean in an SRT file?",
        "The text is shown from second 4 to second 6.2",
        [
          "The text is shown for 4 minutes",
          "The text number 4 is shown for 6.2 seconds",
        ],
        "The order is hours, minutes, seconds, and thousandths after the comma.",
        1,
      ),
    },
  },
  "subtitles-in-godot-4": {
    task: "Read WebVTT as well",
    goal: "Teach the reader a second format, with notes, shorter times and names of speakers.",
    why: "WebVTT is the format of the web. It is close to SRT, so one reader can do both.",
    result: "One function that reads .srt and .vtt files.",
    pre: heard,
    godot: godot(
      "WebVTT reader",
      ["Script", "main.gd"],
      "https://www.w3.org/TR/webvtt1/",
      [
        ["Press F6.", RUN, { see: "The subtitles of radio.srt." }],
        [
          "Open main.gd and read radio.vtt.",
          "Script ▸ main.gd ▸ _ready",
          gd(
            '	cues = read_file(FileAccess.get_file_as_string("res://radio.vtt"))',
          ),
        ],
        [
          "Look for the line with the arrow, instead of counting lines. Leave out blocks without one, and turn <v Radio> into a name.",
          "Script ▸ main.gd ▸ read_file",
          gd(from(c.vttReads, "func read_file", "\nfunc seconds")),
        ],
        [
          "Allow times without hours.",
          "Script ▸ main.gd ▸ seconds",
          gd(from(c.vttReads, "func seconds")),
        ],
        ["Press F6 again.", RUN, { see: "Radio: This is the valley radio." }],
      ],
      "Change the name back to radio.srt. The same script reads it, too.",
      [
        [
          "The word WEBVTT appears as a subtitle.",
          "Blocks without an arrow have to be left out with continue.",
        ],
        [
          "Codes such as <i> can be seen in the text.",
          "This reader knows only <v name>. Remove other codes, or use a RichTextLabel.",
        ],
      ],
      {
        ...editor,
        code: ["text", c.vtt.split("\n\n").slice(0, 3).join("\n\n")],
      },
    ),
    q: quiz(
      "What can WebVTT say that plain SRT cannot?",
      "Who is speaking",
      ["When a text begins", "That a text has two lines"],
      "The code <v Mira> names a voice. In SRT, people write the name into the text itself.",
    ),
    second: {
      task: "Keep text and voice together",
      goal: "Take the time from the voice itself, so that a pause cannot separate them.",
      why: "A second clock goes wrong as soon as somebody pauses, jumps or has a slow computer.",
      result: "Subtitles that stop and go on with the voice.",
      pre: [...heard, "Space stops and continues the voice"],
      godot: godot(
        "One clock",
        ["Script", "main.gd"],
        D + "tutorials/audio/sync_with_audio.html",
        [
          [
            "Press F6. Press Space, wait two seconds, and press Space again.",
            RUN,
            { see: "The two times at the top are no longer equal." },
          ],
          [
            "Open main.gd and find the second clock.",
            "Script ▸ main.gd ▸ _process",
            gd("	time += delta\n	var now := time"),
          ],
          [
            "Delete the variable time, and ask the voice where it is.",
            "Script ▸ main.gd ▸ _process",
            gd("	var now: float = $Radio.get_playback_position()"),
          ],
          [
            "Press F6 and use Space again.",
            RUN,
            { see: "Both times are always equal." },
          ],
        ],
        "You can pause as often as you like, and each text still appears with its sentence.",
        [
          [
            "Godot says that delta is not used.",
            "Name it _delta. The underscore tells Godot that you know.",
          ],
          [
            "The subtitles jump a little.",
            "The position moves in small steps. For music games, add AudioServer.get_time_since_last_mix().",
          ],
        ],
        editor,
      ),
      q: quiz(
        "Which clock should subtitles follow?",
        "The position of the voice",
        ["The time since the game was started", "The number of drawn frames"],
        "Only the voice knows how much of it has been heard.",
        1,
      ),
    },
  },
  "subtitles-in-godot-5": {
    task: "Subtitle a finished film",
    goal: "Play a video file and show the subtitles from an SRT file over it.",
    why: "Films that were made before cannot know your settings. The game has to draw the words on top.",
    result: "A film of twelve seconds with subtitles that can be switched off.",
    pre: [
      ...heard,
      "Godot plays films in the format Ogg Theora (.ogv). Convert others with FFmpeg first",
    ],
    godot: godot(
      "VideoStreamPlayer",
      ["Scene dock", "Add Child Node", "VideoStreamPlayer"],
      D + "tutorials/animation/playing_videos.html",
      [
        [
          "Add a VideoStreamPlayer to Main and name it Film.",
          "Scene dock ▸ Add Child Node",
        ],
        [
          "Drag film.ogv onto Stream, switch Autoplay and Expand on, and set Size to 960 × 540.",
          inspector("Stream, Autoplay, Expand and Layout ▸ Transform"),
        ],
        [
          "Open main.gd and take the position of the film instead of 0.",
          "Script ▸ main.gd ▸ _process",
          gd("	var now: float = $Film.stream_position"),
        ],
        [
          "Press F6.",
          RUN,
          { see: "The film fills the window, with subtitles." },
        ],
      ],
      "Each sentence appears when the voice says it, up to the end of the film.",
      [
        [
          "The film covers the subtitles.",
          "The box has to be inside a CanvasLayer. It is drawn above everything else.",
        ],
        [
          "The film is tiny.",
          "Switch Expand on, and set Size to the size of the window. Full Rect works only inside another control or a CanvasLayer.",
        ],
      ],
      {
        notes:
          "The film was drawn by Godot for this course. Project ▸ Movie Maker writes such a film from your own scene.",
      },
    ),
    q: quiz(
      "Why should the words not be a part of the picture of the film?",
      "Players could not switch them off, enlarge or translate them",
      ["The film would lose its sound", "Godot cannot show letters in films"],
      "Words in the picture can never be changed again. Files beside the film can.",
    ),
    second: {
      task: "Subtitle a live cutscene",
      goal: "Put the words onto the timeline of an animation.",
      why: "A scene that plays in the game itself often changes until the last week. Its words should move with it.",
      result: "A cutscene in which steps and words have the same clock.",
      pre,
      godot: godot(
        "AnimationPlayer with a text track",
        ["Animation panel", "Insert Key"],
        D + "tutorials/animation/introduction.html",
        [
          [
            "Press F6 and watch the scene.",
            RUN,
            {
              see: "Mira comes, Blob appears, and Mira runs away. The box is empty.",
            },
          ],
          [
            "Select Moves, so that the Animation panel opens, and then Text.",
            "Scene dock",
          ],
          [
            "Write It is quiet here. into Text. Click the key beside it, and then Create.",
            inspector("Text ▸ key icon"),
          ],
          [
            "Go to second 2, write Did you hear that? and click the key. At 4.5, do the same with Run!",
            "Animation panel ▸ position",
          ],
          [
            "Press F6 again.",
            RUN,
            { see: "Three texts, each at the right moment." },
          ],
        ],
        "Move a key of the text on the timeline. The word comes earlier or later, without any code.",
        [
          [
            "There is no key beside Text.",
            "The Animation panel must be open. Select Moves first.",
          ],
          [
            "The letters appear one after the other.",
            "Set the update mode of the text track to Discrete.",
          ],
        ],
      ),
      q: quiz(
        "What is the advantage of text keys in the animation?",
        "Movement and words share one timeline",
        [
          "The text is translated by itself",
          "The scene needs no AnimationPlayer",
        ],
        "When you make the scene longer or shorter, you see at once which words have to move.",
        1,
      ),
    },
  },
  "subtitles-in-godot-6": {
    task: "Let players choose the text size",
    goal: "Connect a slider to the font size of the subtitles.",
    why: "There is no size that is right for everybody. A phone, a television and tired eyes need different ones.",
    result: "A slider from 18 to 48 that works at once.",
    pre,
    godot: godot(
      "Font size at runtime",
      ["Script", "settings.gd"],
      D + "classes/class_control.html",
      [
        ["Press F6 and move the slider.", RUN, { see: "Nothing happens." }],
        [
          "Select Settings and attach a new script settings.gd.",
          "Scene dock ▸ Attach Script",
        ],
        [
          "Write a function that changes the font size.",
          "Script ▸ settings.gd",
          gd(from(c.sizeSetting, "func change_size")),
        ],
        [
          "Connect the signal of the slider to the function.",
          "Script ▸ settings.gd",
          gd(from(c.sizeSetting, "func _ready", "\nfunc change_size")),
        ],
        [
          "Press F6 and move the slider again.",
          RUN,
          { see: "The text and its box grow and shrink." },
        ],
      ],
      "Even at 48, no letter leaves the window.",
      [
        [
          "The box is cut off at the bottom.",
          "Set Grow Vertical of Box to Begin.",
        ],
        [
          "Long words leave the box.",
          "Set Autowrap Mode of the label to Word (Smart).",
        ],
      ],
      editor,
    ),
    q: quiz(
      "Why does the setting show a sample line?",
      "So that players see the result while they choose",
      ["Because sliders need a text", "To test the translation"],
      "Otherwise everybody would have to leave the menu, wait for a dialogue and come back.",
    ),
    second: {
      task: "Let players choose the background",
      goal: "Connect a slider to the darkness of the box.",
      why: "A solid box is the easiest to read, but it hides a part of the picture. Players should decide.",
      result: "A box from invisible to solid black.",
      pre,
      godot: godot(
        "StyleBoxFlat at runtime",
        ["Script", "settings.gd"],
        D + "classes/class_styleboxflat.html",
        [
          [
            "Select Settings and attach a new script settings.gd.",
            "Scene dock ▸ Attach Script",
          ],
          [
            "Write a function that gets the look of the box, and changes the a of its color.",
            "Script ▸ settings.gd",
            gd(from(c.darkSetting, "func change_dark")),
          ],
          [
            "Connect the signal of the slider to the function.",
            "Script ▸ settings.gd",
            gd(from(c.darkSetting, "func _ready", "\nfunc change_dark")),
          ],
          [
            "Press F6 and try 0, 1 and something between them.",
            RUN,
            { see: "The box becomes invisible, solid, and transparent." },
          ],
        ],
        "The text itself keeps its strength. Only the box changes.",
        [
          [
            "The letters fade, too.",
            "Change bg_color.a and not modulate.a, which changes everything inside.",
          ],
          [
            "Other boxes change as well.",
            "They share one StyleBoxFlat. Use duplicate() before you change it.",
          ],
        ],
        editor,
      ),
      q: quiz(
        "What does the a of a color mean?",
        "How solid it is, from 0 to 1",
        ["How bright it is, from 0 to 255", "The name of the color"],
        "a stands for alpha. 0 is invisible, and 1 is solid.",
        1,
      ),
    },
  },
  "subtitles-in-godot-7": {
    task: "Translate subtitles with a table",
    goal: "Write keys into the dialogue, and let Godot look up the text of each language.",
    why: "Most players speak another language than you. When texts are keys, a new language needs no new code.",
    result: "The dialogue in Spanish, without a Spanish word in the script.",
    pre: heard,
    godot: godot(
      "CSV translation",
      ["Project Settings", "Localization"],
      D + "tutorials/i18n/internationalizing_games.html",
      [
        [
          "Look at texts.csv: a key in the first column, and then one column for each language.",
          "FileSystem ▸ texts.csv",
        ],
        [
          "Open main.gd and write the keys instead of the texts.",
          "Script ▸ main.gd",
          gd(from(c.keyTalk, "const LINES", "\nfunc _ready")),
        ],
        [
          "Click Add and choose all three files that end with .translation.",
          "Project ▸ Project Settings ▸ Localization ▸ Translations",
        ],
        [
          "Write es into Test, and close the window.",
          "Project Settings ▸ General ▸ Internationalization ▸ Locale",
        ],
        ["Press F6.", RUN, { see: "¿Has oído eso?" }],
      ],
      "Write ar into Test and run again. The same script speaks Arabic.",
      [
        [
          "The label shows HEAR.",
          "The key is not in the table, or its translation was not added in the Project Settings.",
        ],
        [
          "A comma cuts a text in two.",
          "Put double quotes around every text in the table.",
        ],
      ],
      {
        code: ["text", c.projects["7-s1"].start["texts.csv"].trimEnd()],
        notes:
          "Godot also reads .po files, which many translation programs use. Keep Test empty when you publish.",
      },
    ),
    q: quiz(
      "What does the script contain after this task?",
      "Keys such as HEAR",
      ["All sentences in three languages", "The path of each translation"],
      "The label looks up the key in the language that is active.",
    ),
    second: {
      task: "Change the language while playing",
      goal: "Let three buttons switch the language in the middle of a dialogue.",
      why: "Players who land in the wrong language must find the way out without reading it.",
      result: "Buttons for English, Arabic and Spanish.",
      pre: heard,
      godot: godot(
        "TranslationServer",
        ["Script", "languages.gd"],
        D + "classes/class_translationserver.html",
        [
          ["Press F6 and click a language.", RUN, { see: "Nothing changes." }],
          [
            "Select Languages and attach a new script languages.gd. The buttons are named en, ar and es.",
            "Scene dock ▸ Attach Script",
          ],
          [
            "Let each button set the language of its own name.",
            "Script ▸ languages.gd",
            gd(from(c.languages, "func _ready")),
          ],
          [
            "Press F6 and switch during the dialogue.",
            RUN,
            { see: "The line changes at once, without a restart." },
          ],
        ],
        "The names of the languages never change. Everybody can find their own.",
        [
          [
            "The names of the buttons are translated, too.",
            "Set Auto Translate Mode of the buttons to Disabled.",
          ],
          [
            "A text that was put together stays in the old language.",
            "Labels only translate pure keys again. Write such texts anew when the language changes.",
          ],
        ],
        editor,
      ),
      q: quiz(
        "How should the button for Arabic be labeled?",
        "العربية",
        ["Arabic", "The word for Arabic in the present language"],
        "Who needs the button may read no other language. So write each name in its own.",
        1,
      ),
    },
  },
  "subtitles-in-godot-8": {
    task: "Show Arabic from right to left",
    goal: "Mirror the box and the text for languages that are read from the right.",
    why: "Arabic, Hebrew, Persian and Urdu begin on the right. A wrong side makes a sentence hard to read, and signs jump to the wrong end.",
    result: "A name on the right, and a sentence that ends on the left.",
    pre: [
      ...pre,
      "The project is set to Arabic: Project Settings ▸ General ▸ Internationalization ▸ Locale ▸ Test",
    ],
    godot: godot(
      "Layout Direction",
      ["Inspector", "Layout", "Localization"],
      D + "tutorials/i18n/internationalizing_games.html",
      [
        [
          "Press F6 and look at the name and at the exclamation mark.",
          RUN,
          { see: "Both are on the wrong side." },
        ],
        [
          "Select Box and set Layout Direction to Based on Application Locale.",
          inspector("Localization ▸ Layout Direction"),
        ],
        [
          "Select Text and set Text Direction to Auto.",
          inspector("BiDi ▸ Text Direction"),
        ],
        [
          "Press F6 again. The editor itself still shows the old side.",
          RUN,
          {
            see: "The name is on the right, and the text follows to its left.",
          },
        ],
      ],
      "Tower 7 inside the Arabic sentence still runs from left to right.",
      [
        [
          "The letters are not connected, or are empty boxes.",
          "The font has no Arabic letters. Add one that has them as a fallback font.",
        ],
        [
          "The sky and other pictures disappear.",
          "Controls that are drawn in the world are mirrored, too. Set their Layout Direction to Left-to-Right.",
        ],
      ],
    ),
    q: quiz(
      "What happens to an English name inside an Arabic sentence?",
      "It runs from left to right, inside of the sentence",
      ["Its letters are turned around", "It moves to the end"],
      "Godot knows the direction of each word. That is what BiDi means: two directions in one text.",
    ),
    second: {
      task: "Cut long speeches into parts",
      goal: "Split a text so that no part has more than two short lines.",
      why: "Who reads a wall of text sees nothing of the scene. Two lines are read at one glance.",
      result: "Three parts instead of one block.",
      pre,
      godot: godot(
        "Two lines at a time",
        ["Script", "main.gd"],
        D + "classes/class_string.html",
        [
          [
            "Press F6 and read.",
            RUN,
            { see: "A block that covers the two figures." },
          ],
          [
            "Open main.gd and add a function that collects words until a part would have more than 70 letters.",
            "Script ▸ main.gd",
            gd(from(c.longInParts, "func parts_of")),
          ],
          [
            "Show one part after the other, each with its own time.",
            "Script ▸ main.gd ▸ _ready",
            gd(
              from(
                c.longInParts,
                "	for part in parts_of",
                "	$Subtitles/Box.visible = false",
              ),
            ),
          ],
          ["Press F6 again.", RUN, { see: "Three parts of up to two lines." }],
        ],
        "The two figures can be seen all the time.",
        [
          [
            "The last words are missing.",
            "Append the last part after the loop.",
          ],
          [
            "Chinese or Japanese is not cut.",
            "These languages have no spaces. Use TextServer.string_get_word_breaks to find the words.",
          ],
        ],
        editor,
      ),
      q: quiz(
        "Where is the best place to cut a long sentence?",
        "Where a thought ends, such as at a comma",
        ["After exactly 35 letters", "In the middle of a word"],
        "The eye then gets a complete thought at a time. The function cuts by length, so check important scenes yourself.",
        1,
      ),
    },
  },
  "subtitles-in-godot-9": {
    task: "Describe sounds with captions",
    goal: "Show what can be heard, and from which side.",
    why: "A creaking door is a warning. Deaf players need it as much as everybody else.",
    result: "Captions such as ◀ [A door creaks].",
    pre: [
      ...pre,
      "A subtitle writes down words. A caption also describes sounds",
    ],
    godot: godot(
      "Captions with a direction",
      ["Script", "main.gd"],
      D + "classes/class_audiostreamplayer2d.html",
      [
        [
          "Press F6 and switch your sound off.",
          RUN,
          { see: "Nothing tells you about the door and the bell." },
        ],
        [
          "Add a function that puts the words into brackets, with an arrow to the side of the sound.",
          "Script ▸ main.gd",
          gd(from(c.noisesShown, "func caption")),
        ],
        [
          "Call it for the door and for the bell.",
          "Script ▸ main.gd ▸ _ready",
          gd(
            '		$Door.play()\n		caption("A door creaks", $Door)\n		# …\n		$Bell.play()\n		caption("A bell rings", $Bell)',
          ),
        ],
        [
          "Press F6 again, still without sound.",
          RUN,
          { see: "The arrow shows where each sound comes from." },
        ],
      ],
      "You know without any sound what happened, and on which side.",
      [
        [
          "Captions of two sounds replace each other.",
          "Give each caption a label of its own inside of a VBoxContainer.",
        ],
        [
          "The screen is full of captions.",
          "Describe only what matters: danger, hints and jokes, but not every step.",
        ],
      ],
      editor,
    ),
    q: quiz(
      "Which sound needs a caption most?",
      "An enemy who comes from behind",
      ["The hero's own steps", "Wind in the background"],
      "Ask what a player would miss without the sound.",
    ),
    second: {
      task: "Save the subtitle settings",
      goal: "Keep the choices of the player after the game was closed.",
      why: "Who needs large letters needs them every day. Nobody wants to look for the setting again.",
      result: "Settings that are still there after a restart.",
      pre,
      godot: godot(
        "ConfigFile",
        ["Script", "settings.gd"],
        D + "classes/class_configfile.html",
        [
          [
            "Press F6, choose a large size, close the game and start it again.",
            RUN,
            { see: "The size is 28 again." },
          ],
          [
            "Open settings.gd and add a file for the settings.",
            "Script ▸ settings.gd",
            gd(from(c.keepsSettings, "const FILE", "\nfunc _ready")),
          ],
          [
            "Read both values at the start. The last value counts when there is no file yet.",
            "Script ▸ settings.gd ▸ _ready",
            gd(from(c.keepsSettings, "	file.load", "	$List/Show.toggled")),
          ],
          [
            "Write them down after each change.",
            "Script ▸ settings.gd ▸ apply",
            gd(from(c.keepsSettings, '	file.set_value("subtitles", "show"')),
          ],
          [
            "Press F6, change something, and start the game again.",
            RUN,
            { see: "Your size is still there." },
          ],
        ],
        "Switch the subtitles off and restart. They stay off, until you switch them on again.",
        [
          [
            "Nothing is saved.",
            "Use user:// and not res://. An exported game may not write into its own files.",
          ],
          [
            "Where is the file?",
            "Project ▸ Open User Data Folder shows it. It is a text file.",
          ],
        ],
        editor,
      ),
      q: quiz(
        "Why are settings saved in user://?",
        "Every exported game may write there",
        ["It is faster than res://", "It is sent to other computers"],
        "res:// lies inside of the finished game and can only be read.",
        1,
      ),
    },
  },
};

export default Object.fromEntries(
  Object.entries(course).map(([id, { second, ...lesson }]) => [
    id,
    {
      engines: ["godot"],
      ...lesson,
      second: { engines: ["godot"], ...second },
    },
  ]),
);
