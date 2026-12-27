// Tutorials: Sound Effects in Audacity. Shorthand is documented in common.mjs, and
// `second` is the other task of a lesson. Every step was done in Audacity 3.7.7 on
// 27 December 2026 and filmed (scripts/videos/audacity). The videos show the same steps
// in the same order, and you can hear them.
const page = (name) => `https://manual.audacityteam.org/man/${name}.html`;
const TRACK = "Track";
const EQ = "Effect ▸ EQ and Filters";
const VOLUME = "Effect ▸ Volume and Compression";
const FADE = "Effect ▸ Fading";
const PLAY = "Transport toolbar ▸ Play (Space)";
const pre = [
  "Audacity 3.7 or newer. It is free, for Windows, macOS and Linux, from audacityteam.org",
  "Headphones or speakers. The sounds of a task are in the ZIP above the steps",
];
const quiz = (question, right, wrong, why, place = 2) => [
  "choice",
  question,
  [right, ...wrong],
  0,
  why,
  place,
];
const task = (words, guide, q) => {
  const [title, goal, why, result] = words;
  const [name, at, manual, steps, check, mistakes, notes] = guide;
  return {
    ...{ task: title, goal, why, result, engines: ["audacity"], pre },
    audacity: {
      ...{ name, at: [at], panel: at[0], docs: page(manual), steps, check },
      ...{ mistakes, ...(notes ? { notes } : {}) },
    },
    q,
  };
};

const tasks = [
  task(
    [
      "Make a coin sound",
      "Build a reward sound from two tones.",
      "The sound of a coin is heard hundreds of times in a game. It has to be short, bright and friendly.",
      "coin.wav, half a second long, made from nothing.",
    ],
    [
      "Tone generator",
      ["Generate", "Tone..."],
      "tone",
      [
        [
          "Add a track with Tracks ▸ Add New ▸ Mono Track. Drag in it from 0 to 0.5 seconds.",
          TRACK,
          { see: "The chosen time is blue." },
        ],
        [
          "Choose Generate ▸ Tone. Set Square, 1319 hertz and an amplitude of 0.4, and click Generate.",
          "Generate ▸ Tone",
        ],
        [
          "Choose 0 to 0.08 seconds, and generate a tone with 988 hertz there.",
          "Generate ▸ Tone",
        ],
        ["Choose the long tone, and let it fade out.", FADE + " ▸ Fade Out"],
        [
          "Choose everything, and press Space.",
          PLAY,
          { see: "You hear a coin." },
        ],
      ],
      "Exchange the two numbers. The sound goes down now, and feels like a loss.",
      [
        [
          "The tone is 30 seconds long.",
          "Nothing was chosen. Drag in the track first, because the tone gets exactly this length.",
        ],
        [
          "It hurts in the ears.",
          "A square wave sounds louder than a sine. Keep the amplitude at 0.4 or lower.",
        ],
      ],
    ],
    quiz(
      "Why does the second tone sound like a reward?",
      "It is higher than the first one",
      ["It is longer than ten seconds", "It has no volume"],
      "Rising tones feel like success, falling ones like failure. Nearly all games use this.",
    ),
  ),
  task(
    [
      "Make a jump sound",
      "Let a tone slide up for a jump.",
      "Players feel a jump more when its sound goes the same way.",
      "jump.wav, 0.3 seconds long, which slides from 250 to 750 hertz.",
    ],
    [
      "Chirp generator",
      ["Generate", "Chirp..."],
      "chirp",
      [
        ["In a new mono track, choose 0 to 0.3 seconds.", TRACK],
        [
          "Choose Generate ▸ Chirp, and set the waveform to Square.",
          "Generate ▸ Chirp",
        ],
        [
          "Set the frequency from 250 to 750, and the amplitude from 0.4 to 0.05. Click Generate.",
          "Generate ▸ Chirp",
          { see: "The waves get closer and smaller." },
        ],
        ["Press Space.", PLAY, { see: "You hear a jump." }],
      ],
      "Try 750 to 250 for a fall, and 3000 to 200 in 0.15 seconds for a laser.",
      [
        [
          "It sounds like a siren.",
          "It is too long. A jump sound is shorter than the jump itself.",
        ],
        [
          "There is a click at the end.",
          "The amplitude at the end is too high. Set it to 0.05, or add a Fade Out.",
        ],
      ],
    ],
    quiz(
      "What is a chirp?",
      "A tone whose pitch slides",
      ["A recording of a bird", "Two tones at the same time"],
      "It has a frequency at the start and one at the end.",
      1,
    ),
  ),
  task(
    [
      "Cut one step out of a recording",
      "Keep one good step, and remove everything else.",
      "Silence before a sound makes a game feel slow: the foot is down, and the sound comes later.",
      "step.wav with a single step that starts at once.",
    ],
    [
      "Trim Audio",
      ["Edit", "Remove Special", "Trim Audio"],
      "edit_menu_remove_special",
      [
        [
          "Open steps-recording.wav with File ▸ Import ▸ Audio, and listen to it.",
          PLAY,
          { see: "Three steps with long pauses." },
        ],
        ["Drag around the second step, from about 2.59 to 2.9 seconds.", TRACK],
        [
          "Choose Trim Audio.",
          "Edit ▸ Remove Special ▸ Trim Audio (Ctrl+T)",
          { see: "Only the step is left." },
        ],
        [
          "Move it to the beginning with Start to Zero, and press Ctrl+F.",
          "Tracks ▸ Align Tracks ▸ Start to Zero",
        ],
        ["Choose everything, and listen.", PLAY],
      ],
      "At 0 seconds, the wave already moves. There is no flat line before it.",
      [
        [
          "The step is cut off.",
          "Undo with Ctrl+Z. Zoom in with Ctrl+1 before you choose, so that you see where it begins.",
        ],
        [
          "It still begins late in the game.",
          "The engine exports from 0. Move the clip to the beginning before you export.",
        ],
      ],
    ],
    quiz(
      "What happens with silence at the beginning of a sound?",
      "The game answers too late",
      ["The file cannot be opened", "The sound gets louder"],
      "Even 0.1 seconds can be felt, above all in fast games.",
    ),
  ),
  task(
    [
      "Take the click away",
      "Use short fades at the beginning and the end.",
      "When a wave is cut in the middle, the speaker has to jump. You hear this jump as a click.",
      "engine-soft.wav, which begins and ends cleanly.",
    ],
    [
      "Fade In and Fade Out",
      ["Effect", "Fading", "Fade In"],
      "creating_a_crossfade",
      [
        [
          "Open engine.wav, and listen to its beginning and its end.",
          PLAY,
          { see: "It clicks twice." },
        ],
        ["Choose 0 to 0.1 seconds, and use Fade In.", FADE + " ▸ Fade In"],
        ["Choose 1.7 to 2 seconds, and use Fade Out.", FADE + " ▸ Fade Out"],
        [
          "Choose everything, and listen again.",
          PLAY,
          { see: "No click any more." },
        ],
      ],
      "Undo both fades, and use only 0.01 seconds each. The click is gone as well.",
      [
        [
          "The sound begins too softly.",
          "Your fade is too long. For hits and steps, take 0.002 to 0.01 seconds.",
        ],
        [
          "It still clicks in a loop.",
          "A loop needs an end that fits its beginning. That is a task of its own: lesson 5.",
        ],
      ],
    ],
    quiz(
      "Where does the click come from?",
      "The wave starts in the middle instead of at zero",
      ["The file is too large", "The volume is too low"],
      "A fade lets the wave begin at zero.",
      1,
    ),
  ),
  task(
    [
      "Make a footstep without a microphone",
      "Shape noise into a step.",
      "Many effects in games were never recorded. With noise and filters, you make them in a minute, and they belong to you.",
      "footstep.wav: a dull step on earth.",
    ],
    [
      "Noise and Low-Pass Filter",
      ["Generate", "Noise..."],
      "noise",
      [
        ["In a new mono track, choose 0 to 0.15 seconds.", TRACK],
        [
          "Generate noise: Brownian, with an amplitude of 0.8.",
          "Generate ▸ Noise",
        ],
        [
          "Use Fade Out twice.",
          FADE + " ▸ Fade Out",
          { see: "The wave falls quickly." },
        ],
        ["Use a Low-Pass Filter with 900 hertz.", EQ + " ▸ Low-Pass Filter"],
        [
          "Use Normalize with -1 decibel, and switch Remove DC offset off.",
          VOLUME + " ▸ Normalize",
          { see: "The wave fills the track." },
        ],
        ["Press Space a few times.", PLAY, { see: "Steps on earth." }],
      ],
      "Do it again with 4000 hertz. Now somebody walks on stone.",
      [
        [
          "It sounds like a drum.",
          "It is too deep. Take pink noise instead of Brownian noise.",
        ],
        [
          "Nothing can be heard.",
          "After the fades and the filter, the sound is very quiet. Normalize brings it back.",
        ],
      ],
    ],
    quiz(
      "What does a Low-Pass Filter let through?",
      "Low, deep tones",
      ["Quiet tones", "Only the first second"],
      "Everything above its frequency gets quieter. So a sound becomes dull, or seems far away.",
      1,
    ),
  ),
  task(
    [
      "Make three steps of one",
      "Vary a sound, so that it never repeats exactly.",
      "The same step twenty times in a row sounds like a machine. Three variations are enough to hide it.",
      "Three steps with different speed and pitch, one after the other.",
    ],
    [
      "Change Speed and Pitch",
      ["Effect", "Pitch and Tempo", "Change Speed and Pitch..."],
      "change_speed",
      [
        [
          "Open footstep.wav, choose it, and press Ctrl+D. Choose the copy below.",
          "Edit ▸ Duplicate",
        ],
        [
          "Change Speed and Pitch by 15 percent.",
          "Effect ▸ Pitch and Tempo ▸ Change Speed and Pitch",
          { see: "The copy is shorter." },
        ],
        [
          "Duplicate the first step again, and change this copy by -15 percent.",
          "Effect ▸ Pitch and Tempo ▸ Change Speed and Pitch",
        ],
        [
          "Choose everything, and use Align End to End.",
          "Tracks ▸ Align Tracks ▸ Align End to End",
        ],
        ["Listen.", PLAY, { see: "Three steps, and each is different." }],
      ],
      "Export each track as a file of its own, as in lesson 8. Your game picks one by chance.",
      [
        [
          "All tracks have changed.",
          "The effect works on everything that is chosen. Click into one track first.",
        ],
        [
          "The steps sound like different people.",
          "15 percent is the limit. For one person, 5 to 10 are enough.",
        ],
      ],
      "Game engines can also change the pitch by chance while playing. Sound in Godot shows it in lesson 2. Real variations sound better, because the length and the color change, too.",
    ],
    quiz(
      "Why are variations important?",
      "The ear notices exact repetition at once",
      ["The files get smaller", "The game runs faster"],
      "In nature, no sound comes twice in exactly the same way.",
    ),
  ),
  task(
    [
      "Build an explosion",
      "Make a combat sound from noise, distortion and a filter.",
      "An explosion needs three things: a hard start, roughness, and a long, dull tail.",
      "explosion.wav, two seconds long.",
    ],
    [
      "Distortion",
      ["Effect", "Distortion and Modulation", "Distortion..."],
      "distortion",
      [
        [
          "In a new mono track, choose 0 to 2 seconds, and generate Brownian noise with 0.9.",
          "Generate ▸ Noise",
        ],
        ["Use Studio Fade Out, and then Fade Out.", FADE],
        [
          "Use Distortion with Hard Clipping and a Drive of 60.",
          "Effect ▸ Distortion and Modulation ▸ Distortion",
          { see: "The tops of the wave are flat." },
        ],
        ["Use a Low-Pass Filter with 700 hertz.", EQ + " ▸ Low-Pass Filter"],
        [
          "Use Normalize without Remove DC offset, and press Space.",
          VOLUME + " ▸ Normalize",
          { see: "You hear an explosion." },
        ],
      ],
      "Make a small one: 0.5 seconds, and 3000 hertz. Both together are a large one with splinters.",
      [
        [
          "It ends with a click.",
          "Remove DC offset was on. It moves the whole wave, so the faded end is no longer at zero.",
        ],
        [
          "It sounds like the sea.",
          "The beginning is too soft. Fade out twice, and never fade in.",
        ],
        [
          "It is much louder than all other sounds.",
          "Turn it down in the game, and not here. So the file keeps its full quality.",
        ],
      ],
    ],
    quiz(
      "What does distortion do to a wave?",
      "It cuts off its tops",
      ["It plays it backwards", "It removes the deep tones"],
      "So new, rough tones appear. A little makes a sound powerful, and too much makes it tiring.",
      1,
    ),
  ),
  task(
    [
      "Layer two sounds into one hit",
      "Put a crack over a thud.",
      "One sound alone is either clear or heavy. A good hit is both.",
      "hit.wav: a sword on a shield.",
    ],
    [
      "Mix and Render",
      ["Tracks", "Mix", "Mix and Render"],
      "tracks_menu_mix",
      [
        [
          "Open thud.wav and crack.wav. Click Solo in the first track, and listen.",
          "Track panel ▸ Solo",
        ],
        [
          "Click Solo in the second track instead, and listen.",
          "Track panel ▸ Solo",
        ],
        [
          "Switch Solo off, and listen to both.",
          PLAY,
          { see: "One hit, and no longer two sounds." },
        ],
        [
          "Choose everything, and use Mix and Render.",
          "Tracks ▸ Mix ▸ Mix and Render",
          { see: "One track is left." },
        ],
        ["Use Normalize, and listen.", VOLUME + " ▸ Normalize"],
      ],
      "Undo the mix, move the crack by 0.05 seconds, and listen. Now you hear two sounds again.",
      [
        [
          "The red line in the meter lights up.",
          "Both waves together are too loud. Normalize after the mix, or lower the volume of a track before.",
        ],
        ["You hear only one of them.", "Solo or Mute is still on in a track."],
      ],
    ],
    quiz(
      "Which layers does a strong hit need?",
      "Something sharp and something deep",
      ["Two deep sounds", "Music and a voice"],
      "The sharp part tells when it happens, the deep one how heavy it is.",
    ),
  ),
  task(
    [
      "Make wind",
      "Turn pink noise into an ambience.",
      "Without a background, a world seems dead. Nobody notices wind, but everybody notices when it is missing.",
      "wind.wav, ten seconds long, which comes and goes.",
    ],
    [
      "Tremolo",
      ["Effect", "Distortion and Modulation", "Tremolo..."],
      "tremolo",
      [
        [
          "In a new mono track, choose 0 to 10 seconds, and generate pink noise with 0.8.",
          "Generate ▸ Noise",
        ],
        [
          "Use a Low-Pass Filter with 350 hertz and 12 dB.",
          EQ + " ▸ Low-Pass Filter",
        ],
        [
          "Use Tremolo with a Wet level of 70 and a Frequency of 0.2.",
          "Effect ▸ Distortion and Modulation ▸ Tremolo",
          { see: "The wave swells and falls, twice in ten seconds." },
        ],
        ["Use Normalize with -6 decibels.", VOLUME + " ▸ Normalize"],
        ["Listen.", PLAY, { see: "Wind on a mountain." }],
      ],
      "Try 1500 hertz and a Frequency of 0.1. That is the sea.",
      [
        [
          "It sounds like a radio without a station.",
          "The hiss is still there. Lower the frequency of the filter.",
        ],
        [
          "It sounds like a helicopter.",
          "The Tremolo is too fast. 0.2 means once in five seconds.",
        ],
      ],
    ],
    quiz(
      "Why is the wind normalized to -6, and not to -1 decibel?",
      "A background should stay behind other sounds",
      ["Wind cannot be louder", "-1 is only for voices"],
      "What plays all the time has to leave room for steps, voices and hits.",
    ),
  ),
  task(
    [
      "Make a loop without a seam",
      "Lay the end of a sound over its beginning.",
      "A background plays for minutes. If its end does not fit its beginning, players hear a jump every ten seconds.",
      "wind-loop.wav, nine seconds long, which can be repeated for ever.",
    ],
    [
      "Crossfade by hand",
      ["Edit", "Audio Clips", "Split New"],
      "crossfade_tracks",
      [
        ["Open wind.wav, and choose the last second, 9 to 10.", TRACK],
        [
          "Use Split New.",
          "Edit ▸ Audio Clips ▸ Split New",
          { see: "The last second lies in a track of its own." },
        ],
        [
          "Click into the panel of the new track, and use Start to Zero.",
          "Tracks ▸ Align Tracks ▸ Start to Zero",
        ],
        [
          "Fade the short piece out. Fade the first second of the long one in.",
          FADE,
          { see: "One gets smaller while the other one grows." },
        ],
        [
          "Choose everything, and use Mix and Render.",
          "Tracks ▸ Mix ▸ Mix and Render",
        ],
        [
          "Use Set Loop to Selection. Click at 7 seconds, and press Space.",
          "Transport ▸ Looping ▸ Set Loop to Selection",
          { see: "It goes over the end without a jump." },
        ],
      ],
      "Close your eyes while it plays. Can you tell when it starts again?",
      [
        [
          "Both pieces moved.",
          "Both tracks were chosen. Click into the panel at the left of the short one first.",
        ],
        [
          "There is a short gap in the game.",
          "MP3 files get a gap at the beginning. Use WAV or Ogg Vorbis for loops.",
        ],
      ],
    ],
    quiz(
      "Why does the end go over the beginning?",
      "So the last moment flows into the first one",
      ["So the file gets twice as long", "To make it louder"],
      "After the last sample comes the first one, and it continues exactly there.",
    ),
  ),
  task(
    [
      "Remove noise from a voice",
      "Teach Audacity what the noise is, and take it away.",
      "Few people have a silent studio. With this effect, a recording from your room can be used.",
      "voice-clean.wav without the hiss of the room.",
    ],
    [
      "Noise Reduction",
      ["Effect", "Noise Removal and Repair", "Noise Reduction..."],
      "noise_reduction",
      [
        [
          "Open voice-noisy.wav, and listen.",
          PLAY,
          { see: "Hiss and a hum behind the voice." },
        ],
        [
          "Choose 0 to 1.2 seconds, where nobody speaks. Open Noise Reduction, and click Get Noise Profile.",
          "Effect ▸ Noise Removal and Repair ▸ Noise Reduction",
        ],
        [
          "Choose everything, and open the window again.",
          "Effect ▸ Noise Removal and Repair ▸ Noise Reduction",
        ],
        [
          "Set Noise reduction to 18, and click OK.",
          "Noise Reduction ▸ Step 2",
          { see: "The line between the words is flat." },
        ],
        ["Listen to the same place.", PLAY],
      ],
      "Undo, and try 40 decibels. The voice sounds as if it came through water.",
      [
        [
          "The voice sounds metallic.",
          "Take away less, 9 to 18 decibels. A little noise is better than a broken voice.",
        ],
        [
          "OK is gray.",
          "There is no profile yet. Do step 1 with a silent part first.",
        ],
      ],
      "When you record yourself, stay silent for the first two seconds. That is your profile. Never record other people without asking them.",
    ],
    quiz(
      "Which part do you choose for the noise profile?",
      "One in which nobody speaks",
      ["The loudest word", "The whole recording"],
      "Audacity has to hear only the noise, or it takes the voice away as well.",
      1,
    ),
  ),
  task(
    [
      "Make a voice clear",
      "Remove rumbling, and lift the treble.",
      "Players listen on phones and in loud rooms. A dull voice cannot be understood there.",
      "voice-clear.wav, which can be understood on small speakers.",
    ],
    [
      "High-Pass Filter, Bass and Treble",
      ["Effect", "EQ and Filters", "High-Pass Filter..."],
      "high_pass_filter",
      [
        ["Open voice-clean.wav, and listen.", PLAY],
        [
          "Choose everything. Use a High-Pass Filter with 100 hertz and 24 dB.",
          EQ + " ▸ High-Pass Filter",
        ],
        ["Set Treble to 9.", EQ + " ▸ Bass and Treble"],
        [
          "Listen again.",
          PLAY,
          { see: "The voice is brighter, and closer to you." },
        ],
      ],
      "Compare with Ctrl+Z and Ctrl+Y while you listen on the speaker of a phone.",
      [
        [
          "The voice is thin.",
          "The filter goes too high. For deep voices, take 80 hertz.",
        ],
        ["Every S hurts.", "Too much treble. Go back to 4 or 5 decibels."],
      ],
    ],
    quiz(
      "What comes first?",
      "Take away what disturbs",
      ["Lift the treble", "Make it louder"],
      "Otherwise you also lift the noise, and it is harder to remove later.",
      1,
    ),
  ),
  task(
    [
      "Even out whisper and shout",
      "Use a compressor for a voice.",
      "In a game, music and steps play at the same time. A whisper gets lost, and a shout hurts.",
      "voice-even.wav, in which you understand every word.",
    ],
    [
      "Compressor",
      ["Effect", "Volume and Compression", "Compressor..."],
      "compressor",
      [
        [
          "Open voice-uneven.wav, and listen.",
          PLAY,
          { see: "The first part is tiny, the second one large." },
        ],
        [
          "Choose everything, and set Threshold to -30.",
          VOLUME + " ▸ Compressor",
        ],
        [
          "Set Ratio to 5, and Attack to 1.",
          VOLUME + " ▸ Compressor",
          { see: "The curve bends at -30." },
        ],
        ["Set Make-up gain to 16, and click Apply.", VOLUME + " ▸ Compressor"],
        ["Listen.", PLAY, { see: "Both parts are nearly equally large." }],
      ],
      "Try a Ratio of 20. Now everything is equally loud, and boring.",
      [
        [
          "The noise between the words got louder.",
          "Make-up gain lifts everything. Remove the noise first, as in lesson 6.",
        ],
        [
          "The first moment of each word is too loud.",
          "The Attack is too slow. 1 millisecond catches it.",
        ],
      ],
      "This is compression of the volume. Compression of the file size is something else, and comes in lesson 8.",
    ],
    quiz(
      "What does a compressor do?",
      "It makes loud parts quieter",
      ["It makes the file smaller", "It removes silence"],
      "Afterwards the whole sound can be turned up, and quiet parts can be heard.",
    ),
  ),
  task(
    [
      "Bring all sounds to one loudness",
      "Match three menu sounds with each other.",
      "Sounds from different places are never equally loud. Players then turn the volume up and down.",
      "Three sounds that fit together.",
    ],
    [
      "Loudness Normalization",
      ["Effect", "Volume and Compression", "Loudness Normalization..."],
      "loudness_normalization",
      [
        [
          "Open click.wav, open.wav and error.wav. Choose everything, use Align End to End, and listen.",
          PLAY,
          { see: "One is weak, and one is far too loud." },
        ],
        ["Open Loudness Normalization.", VOLUME + " ▸ Loudness Normalization"],
        [
          "Set Normalize to RMS, and the value to -20. Click Apply.",
          VOLUME + " ▸ Loudness Normalization",
        ],
        ["Listen again.", PLAY, { see: "No sound stands out any more." }],
      ],
      "Undo, and use Normalize instead. The peaks are equal, but the error is still too loud.",
      [
        [
          "A sound got crackles.",
          "Its peaks are above 0 now. Take -23 instead of -20 for all of them.",
        ],
        [
          "A step should be quieter than an explosion.",
          "Right. First make all equal, and then set such differences in the game.",
        ],
      ],
    ],
    quiz(
      "What do ears compare?",
      "The average loudness",
      ["The highest peak", "The length of the file"],
      "A short click with a high peak sounds quieter than a buzz with half of it.",
    ),
  ),
  task(
    [
      "Export for a game",
      "Choose the right format for a sound.",
      "One minute of music as WAV has about 5 megabytes in mono. On a phone, that is a lot.",
      "wind.ogg with about 80 kilobytes instead of 794.",
    ],
    [
      "Export Audio",
      ["File", "Export Audio..."],
      "file_export_dialog",
      [
        [
          "Open wind-loop.wav, and choose Export Audio.",
          "File ▸ Export Audio (Ctrl+Shift+E)",
        ],
        [
          "Look at WAV. It keeps everything, and starts at once. Use it for short sounds.",
          "Export Audio ▸ Format",
        ],
        ["Choose Ogg Vorbis for this long one.", "Export Audio ▸ Format"],
        ["Choose Mono, and write wind.ogg as File Name.", "Export Audio"],
        [
          "Choose a folder, and click Export.",
          "Export Audio ▸ Export",
          { see: "The new file is about a tenth of the old one." },
        ],
      ],
      "Listen to both files with headphones. Can you hear which is which?",
      [
        [
          "The game does not find the sound.",
          "Use small letters, no spaces and no special letters in names. Some systems see Wind.ogg and wind.ogg as two files.",
        ],
        [
          "A sound in 3D plays in the middle only.",
          "It is stereo. Export it in mono, so that the engine can place it.",
        ],
      ],
      "Save your project as well, with File ▸ Save Project. An .aup3 file keeps tracks and names, and an exported file does not.",
    ],
    quiz(
      "Which format fits a long background sound?",
      "Ogg Vorbis",
      ["WAV in stereo", "A picture"],
      "It is about ten times smaller. For short, fast sounds, WAV is better, because it does not have to be unpacked.",
      1,
    ),
  ),
  task(
    [
      "Export many sounds at once",
      "Write each track into a file of its own.",
      "A small game already has 30 sounds. One by one, you export for half an hour, and make mistakes with the names.",
      "click.ogg, open.ogg and error.ogg from one project.",
    ],
    [
      "Multiple Files",
      ["File", "Export Audio...", "Multiple Files"],
      "export_multiple",
      [
        [
          "Open click.wav, open.wav and error.wav, and look at the names of the tracks.",
          "Track panel ▸ Name",
        ],
        [
          "Choose Export Audio, and Ogg Vorbis.",
          "File ▸ Export Audio (Ctrl+Shift+E)",
        ],
        [
          "Choose Multiple Files, split by Tracks, and Using Label/Track Name.",
          "Export Audio ▸ Export Range",
        ],
        [
          "Click Export.",
          "Export Audio ▸ Export",
          { see: "A list with three files." },
        ],
      ],
      "Rename a track, and export again. The file has the new name.",
      [
        [
          "Multiple Files is gray.",
          "The project has only one track and no labels. It needs at least two tracks.",
        ],
        [
          "Silence before a sound was exported, too.",
          "Use Start to Zero for all tracks, or switch on Trim blank space before first clip.",
        ],
      ],
      "Keep one project for each group, such as steps, menu and fights. When everything should sound a little deeper later, it is one effect and one export.",
    ],
    quiz(
      "Where do the names of the files come from?",
      "From the names of the tracks",
      ["Audacity invents them", "From the date"],
      "So name your tracks as the game needs the files.",
      1,
    ),
  ),
];

export default Object.fromEntries(
  Array.from({ length: tasks.length / 2 }, (_, i) => [
    `sound-effects-in-audacity-${i + 1}`,
    { ...tasks[i * 2], second: tasks[i * 2 + 1] },
  ]),
);
