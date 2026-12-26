// Tutorials: Sound in Godot. Shorthand is documented in common.mjs, and `second`
// is the other task of a lesson. Every step was done in Godot 4.8 on 26 December
// 2026 and filmed with its sound (scripts/videos/godot). The videos show the same
// steps in the same order.
import * as c from "./sound.mjs";

const D = "https://docs.godotengine.org/en/stable/";
const STREAMS = D + "tutorials/audio/audio_streams.html";
const BUSES = D + "tutorials/audio/audio_buses.html";
const EFFECTS = D + "tutorials/audio/audio_effects.html";
const IMPORT = D + "tutorials/assets_pipeline/importing_audio_samples.html";
const PLAYER = D + "classes/class_audiostreamplayer.html";
const gd = (text) => ({
  code: ["gdscript", text.replace(/^\n+/, "").trimEnd()],
});
const lines = (text, from, to) =>
  text
    .split("\n")
    .slice(from - 1, to)
    .join("\n");
const RUN = "Run bar ▸ Run Current Scene (F6)";
const inspector = (path) => "Inspector ▸ " + path;
const plus = (parent) => `Scene dock ▸ ${parent} ▸ +`;
const IMPORTS = "FileSystem dock ▸ the file, then the Import dock";
const PANEL = "Bottom panel ▸ Audio";
const pre = [
  "Godot 4.3 or newer, with the project of this task. You can download it above the steps",
  "Loudspeakers or headphones. The dark box in the game also draws each sound: the left ear above, the right one below",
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

const course = {
  "sound-in-godot-1": {
    task: "Play your first sound",
    goal: "Let each coin ring when the hero collects it.",
    why: "A sound tells the player at once that something has worked. It is the cheapest way to make a game feel good.",
    result: "Three coins, and three short tones.",
    pre,
    godot: godot(
      "AudioStreamPlayer",
      ["Scene dock", "Main", "+", "AudioStreamPlayer"],
      STREAMS,
      [
        [
          "Press F6 and collect the coins with the arrow keys.",
          RUN,
          { see: "They disappear without a sound." },
        ],
        [
          "Add an AudioStreamPlayer to Main and name it CoinSound.",
          plus("Main"),
        ],
        ["Drag coin.wav onto Stream.", inspector("Stream")],
        [
          "Open coin.gd and play the sound before the coin disappears.",
          "Script ▸ coin.gd ▸ _on_body_entered",
          gd(lines(c.coinSound, 6, 8)),
        ],
        [
          "Press F6 and collect the coins again.",
          RUN,
          { see: "Three spikes appear in the dark box, one for each coin." },
        ],
      ],
      "You hear one tone for each coin, and it is never cut off.",
      [
        [
          "The sound is cut off, or there is none.",
          "The player is a child of the coin and disappears with it. Put it below Main.",
        ],
        [
          "The game stops with “null instance”.",
          "The name has to be CoinSound exactly. The two dots go up from Coin1 to Coins, and from there to Main.",
        ],
      ],
    ),
    q: quiz(
      "What is the stream of an AudioStreamPlayer?",
      "The sound that it plays",
      ["The loudspeaker of the computer", "The volume"],
      "The player is the device, and the stream is the record. One record can lie in several players.",
    ),
    second: {
      task: "Build a jump sound",
      goal: "Make a sound from numbers, and save it as a file.",
      why: "Small sound effects are easy to make yourself. Then you need no licence, and you can change them as you like.",
      result: "A short rising tone with each jump, and the file jump.wav.",
      pre,
      godot: godot(
        "AudioStreamWAV",
        ["Script", "jump_sound.gd"],
        D + "classes/class_audiostreamwav.html",
        [
          [
            "Add an AudioStreamPlayer to Hero and name it JumpSound. Give it a script without a template.",
            plus("Hero"),
          ],
          [
            "Make room for a quarter of a second. One second has 22050 numbers.",
            "Script ▸ jump_sound.gd",
            gd(lines(c.jumpSound, 3, 9)),
          ],
          [
            "Write a wave that gets faster and quieter.",
            "Script ▸ jump_sound.gd ▸ _ready",
            gd(lines(c.jumpSound, 10, 13)),
          ],
          [
            "Put the numbers into a sound. The last line saves it as a WAV file, which other programs can open.",
            "Script ▸ jump_sound.gd ▸ _ready",
            gd(lines(c.jumpSound, 14, 18)),
          ],
          [
            "Open hero.gd and play it with each jump.",
            "Script ▸ hero.gd ▸ below velocity.y = JUMP",
            gd("\t\t$JumpSound.play()"),
          ],
          [
            "Press F6 and jump with the up key.",
            RUN,
            {
              see: "Each jump draws a wedge in the dark box: loud first, then quieter.",
            },
          ],
        ],
        "The tone goes up, and jump.wav lies in the folder of the project.",
        [
          [
            "It clicks at the end.",
            "The wave stops suddenly. The factor 1.0 − part lets it fade to 0.",
          ],
          [
            "I want to use my own recording.",
            "Record and cut it in a program such as Audacity, export it as WAV, and drop the file into the FileSystem dock.",
          ],
        ],
        {
          panel: "Script editor",
          notes:
            "Delete the last line when you have your file. A finished game cannot write into its own folder.",
        },
      ),
      q: quiz(
        "How do you make a sound for falling?",
        "Let the wave go from 900 to 300",
        ["Make the hero heavier", "Play it twice as loud"],
        "A tone that goes up sounds like rising, and one that goes down like falling. People expect this everywhere.",
        3,
      ),
    },
  },

  "sound-in-godot-2": {
    task: "Give the hero footsteps",
    goal: "Play a step after each 80 pixels, and never exactly the same one.",
    why: "Players hear footsteps thousands of times. The same file each time soon sounds like a machine.",
    result: "Soft steps that fit the speed of the hero.",
    pre,
    godot: godot(
      "AudioStreamRandomizer",
      ["Inspector", "Stream", "AudioStreamRandomizer"],
      D + "classes/class_audiostreamrandomizer.html",
      [
        ["Add an AudioStreamPlayer to Hero and name it Steps.", plus("Hero")],
        [
          "Open the list beside Stream and choose AudioStreamRandomizer. Set Random Pitch Semitones to 1.",
          inspector("Stream"),
        ],
        [
          "Open Streams, press Add Element three times, and drag step1, step2 and step3 onto the places.",
          inspector("Stream ▸ Streams"),
        ],
        [
          "Open hero.gd. Count the way on the ground, and play a step after 80 pixels.",
          "Script ▸ hero.gd ▸ above and at the end of _physics_process",
          gd(
            "var walked := 0.0\n\n# at the end of _physics_process:\n" +
              lines(c.steps, 14, 18),
          ),
        ],
        [
          "Press F6, walk and jump.",
          RUN,
          {
            see: "Small spikes at even distances, and none while you are in the air.",
          },
        ],
      ],
      "When you stand still or jump, there is no step.",
      [
        [
          "I hear a rattle instead of steps.",
          "walked is not set back to 0, so a step begins in every frame.",
        ],
        [
          "The steps do not fit the picture.",
          "Change 80 to the length of one step of your character.",
        ],
      ],
      {
        notes:
          "Older versions call the setting Random Pitch and count in another way. There, write 1.06.",
      },
    ),
    q: quiz(
      "Why count the way and not the time?",
      "Then the steps also fit when the hero runs or walks slowly",
      ["Time cannot be measured", "The way is easier to spell"],
      "In a game with a walking animation, you can also play the step with a key in the animation.",
      3,
    ),
    second: {
      task: "Let a row of coins climb",
      goal: "Raise the pitch with each coin that is collected quickly after the last one.",
      why: "A row of tones that climbs makes players want the next coin. Many well-known games do this.",
      result: "Seven coins that sound like a scale.",
      pre,
      godot: godot(
        "Pitch Scale",
        ["Script", "coin_sound.gd"],
        PLAYER,
        [
          [
            "Press F6 and walk through the coins.",
            RUN,
            { see: "Seven equal tones." },
          ],
          [
            "Open coin_sound.gd. Write the steps of a major scale, and two variables.",
            "Script ▸ coin_sound.gd",
            gd(lines(c.streak, 3, 5)),
          ],
          [
            "Count coins that come within one second. After a pause it begins at 0.",
            "Script ▸ coin_sound.gd ▸ collect",
            gd(lines(c.streak, 8, 10)),
          ],
          [
            "Set the pitch before the sound is played. 12 half steps make the tone twice as high.",
            "Script ▸ coin_sound.gd ▸ collect",
            gd(lines(c.streak, 11, 12)),
          ],
          [
            "Press F6 and walk through the coins again.",
            RUN,
            { see: "The tones climb up." },
          ],
        ],
        "Wait two seconds between two coins, and the row begins at the bottom again.",
        [
          [
            "All tones are the same.",
            "Between the coins lies more than a second, or pitch_scale is set after play().",
          ],
          [
            "High tones are shorter.",
            "Pitch Scale plays the file faster. This is normal, and it is hardly noticed with short sounds.",
          ],
        ],
        { panel: "Script editor" },
      ),
      q: quiz(
        "What does Pitch Scale 0.5 do?",
        "The sound is lower and lasts twice as long",
        ["The sound is half as loud", "Only the first half is played"],
        "Half the speed gives half the pitch. For the volume there is Volume dB.",
      ),
    },
  },

  "sound-in-godot-3": {
    task: "Bring a menu to life",
    goal: "Add a tick for moving and a tone for choosing, for all buttons at once.",
    why: "The menu is the first thing that a player touches. Its sounds promise how the game will feel.",
    result: "A menu that answers to keys and to the mouse.",
    pre,
    godot: godot(
      "Sounds for buttons",
      ["Script", "menu.gd"],
      D + "classes/class_basebutton.html",
      [
        [
          "Press F6 and move through the menu with the arrow keys.",
          RUN,
          { see: "It works without a sound." },
        ],
        [
          "Add two AudioStreamPlayers to Main: Hover with hover.wav, and Press with press.wav.",
          plus("Main"),
        ],
        [
          "Open menu.gd and add three lines to the loop.",
          "Script ▸ menu.gd ▸ _ready",
          gd(lines(c.menuSound, 7, 9)),
        ],
        [
          "Look at the middle line. It gives the focus to the button below the mouse, so keys and mouse share one sound.",
          "Script ▸ menu.gd",
        ],
        [
          "Press F6. Use the arrow keys, Space and the mouse.",
          RUN,
          { see: "Small spikes for moving, larger ones for choosing." },
        ],
      ],
      "Each move ticks exactly once, with keys and with the mouse.",
      [
        [
          "It ticks twice with the mouse.",
          "Hover is connected to mouse_entered and to focus_entered. Only focus_entered should play it.",
        ],
        [
          "The first button ticks when the game starts.",
          "grab_focus comes after the loop. It has to be called before the signals are connected.",
        ],
      ],
      { panel: "Script editor" },
    ),
    q: quiz(
      "Which sound should be the quietest?",
      "The one that is heard most often",
      ["The one for quitting", "The one of the largest button"],
      "What you hear a hundred times has to be small. What is rare may be large.",
    ),
    second: {
      task: "Let a door answer",
      goal: "Play one sound for a locked door, and another one when it opens.",
      why: "An action without an answer looks like a fault. A “no” is an answer, too.",
      result: "A door that knocks when it is locked, and creaks when it opens.",
      pre: [...pre, "Space uses the door when the hero stands in front of it"],
      godot: godot(
        "Interaction sounds",
        ["Script", "door.gd"],
        STREAMS,
        [
          [
            "Press F6, walk to the door and press Space.",
            RUN,
            { see: "It shakes a little, without a sound." },
          ],
          [
            "Open door.gd and make room for two sounds.",
            "Script ▸ door.gd ▸ below extends",
            gd(lines(c.doorSound, 3, 4)),
          ],
          [
            "Write a function that puts a sound into the player and plays it. Call it for both cases.",
            "Script ▸ door.gd ▸ use, and at the end",
            gd(lines(c.doorSound, 13, 26)),
          ],
          [
            "Select Door. Drag open.wav onto Open Sound and locked.wav onto Locked Sound.",
            inspector("Open Sound and Locked Sound"),
          ],
          [
            "Press F6 and try the door without the key and with it.",
            RUN,
            { see: "Three knocks first. With the key, a long creak." },
          ],
        ],
        "The open door does not make another sound when you press Space again.",
        [
          [
            "Open Sound is not in the Inspector.",
            "Save the script with Ctrl+S, and select Door again.",
          ],
          [
            "The sound begins again and again.",
            "Use is_action_just_pressed. is_action_pressed is true in every frame.",
          ],
        ],
        { panel: "Script editor" },
      ),
      q: quiz(
        "Why export the two sounds?",
        "Then each door can have its own sounds without new code",
        ["Exported sounds are louder", "Only exported sounds can be played"],
        "An iron gate and a wooden door share the script. Only the files in the Inspector differ.",
        3,
      ),
    },
  },

  "sound-in-godot-4": {
    task: "Make a fight sound right",
    goal: "Give the swing and the hit a sound of their own.",
    why: "Two layers tell two stories: I have struck, and I have hit. Together they give a weapon its weight.",
    result: "A whoosh with each strike, and a knock only when it hits.",
    pre,
    godot: godot(
      "Combat sounds",
      ["Scene dock", "Sword", "+", "AudioStreamPlayer"],
      PLAYER,
      [
        [
          "Add an AudioStreamPlayer to Sword, name it Swing, and drag swing.wav onto Stream.",
          plus("Sword"),
        ],
        [
          "Add another one to Dummy, name it Hit, and drag hit.wav onto Stream.",
          plus("Dummy"),
        ],
        [
          "Open sword.gd and play the swing when a strike begins.",
          "Script ▸ sword.gd ▸ below busy = true",
          gd("\t$Swing.play()"),
        ],
        [
          "Open dummy.gd and play the hit, each time with another pitch.",
          "Script ▸ dummy.gd ▸ beginning of _on_hurt",
          gd("\t$Hit.pitch_scale = randf_range(0.85, 1.15)\n\t$Hit.play()"),
        ],
        [
          "Press F6. Strike near the dummy, and then away from it.",
          RUN,
          { see: "Away from it, there is only the whoosh." },
        ],
      ],
      "With closed eyes you know whether you have hit.",
      [
        [
          "The hit comes too late.",
          "The file begins with silence. The lesson about cleaning a recording shows how to cut it off.",
        ],
        [
          "A second hit cuts off the first one.",
          "Set Max Polyphony of Hit to 3. Then three hits can sound at once.",
        ],
      ],
    ),
    q: quiz(
      "Why does the hit belong to the dummy and not to the sword?",
      "Wood, stone and slime sound different when they are hit",
      ["The sword is too small", "A node can have only one sound"],
      "The sword does not have to know what it meets. Each thing answers with its own sound.",
      3,
    ),
    second: {
      task: "Ring a bell at the cave",
      goal: "Use an invisible area that plays a sound once.",
      why: "Triggers let the world react to the player: a bell, a voice, new music or a trap.",
      result: "A deep bell when the hero enters the cave for the first time.",
      pre,
      godot: godot(
        "Audio trigger",
        ["Scene dock", "Main", "+", "Area2D"],
        D + "tutorials/physics/using_area_2d.html",
        [
          ["Add an Area2D to Main and name it Gate.", plus("Main")],
          [
            "Give it a CollisionShape2D named Shape, with a RectangleShape2D of 40 by 160.",
            plus("Gate"),
          ],
          [
            "Select Gate and set Position to 560 and 340. It must end above the ground.",
            inspector("Transform ▸ Position"),
          ],
          [
            "Give Gate a script. CONNECT_ONE_SHOT listens only once.",
            "Script ▸ gate.gd",
            gd(lines(c.gate, 3, 7)),
          ],
          [
            "Press F6 and walk into the cave, out of it, and in again.",
            RUN,
            { see: "The bell rings the first time only." },
          ],
        ],
        "The bell is silent at the start, and rings exactly at the entrance.",
        [
          [
            "The bell rings when the game starts.",
            "The area touches the ground, and the ground is a body, too. Make it shorter, or use layers and masks.",
          ],
          ["It rings each time.", "CONNECT_ONE_SHOT is missing in connect."],
        ],
      ),
      q: quiz(
        "A voice should speak each time the player enters a shop. What do you change?",
        "Leave CONNECT_ONE_SHOT out",
        ["Make the area larger", "Add a second bell"],
        "Without it, the signal arrives with every visit. Then vary the words, or it gets boring quickly.",
        3,
      ),
    },
  },

  "sound-in-godot-5": {
    task: "Fill a forest with life",
    goal: "Mix wind that never ends with birds that sing by chance.",
    why: "Ambience tells where you are, also outside of the picture. Real places are never quite silent.",
    result: "A forest that you could listen to for minutes.",
    pre,
    godot: godot(
      "Ambience and loops",
      ["Import dock", "Loop Mode"],
      IMPORT,
      [
        [
          "Add an AudioStreamPlayer to Main, name it Wind, drag wind.wav onto Stream and switch Autoplay on.",
          plus("Main"),
        ],
        [
          "Select wind.wav, open the Import dock, set Loop Mode to Forward and press Reimport.",
          IMPORTS,
        ],
        [
          "Add another AudioStreamPlayer named Birds, with a script without a template.",
          plus("Main"),
        ],
        [
          "Wait for a moment by chance, choose a song by chance, and play it.",
          "Script ▸ birds.gd",
          gd(lines(c.birds, 3, 10)),
        ],
        [
          "Press F6 and listen for at least ten seconds.",
          RUN,
          {
            see: "A thin band for the wind, with small groups of spikes for the birds.",
          },
        ],
      ],
      "The wind goes on after its 6 seconds without a gap.",
      [
        [
          "The wind stops after 6 seconds.",
          "Loop Mode was changed, but Reimport was not pressed.",
        ],
        [
          "I hear a click where the loop begins again.",
          "The end of the file has to fit its beginning. Blend them in a sound program, as it was done with this file.",
        ],
      ],
    ),
    q: quiz(
      "Why not one long recording of a forest?",
      "Players would notice when the same bird sings at the same place",
      ["Godot cannot play long files", "Recordings of birds are forbidden"],
      "A few short parts by chance never repeat in the same way, and they need much less memory.",
    ),
    second: {
      task: "Clean a recording",
      goal: "Cut off the silence and raise the volume while importing.",
      why: "Even a good recording often begins late and is too quiet. Then the whole game feels slow.",
      result: "A voice that answers at once.",
      pre: [...pre, "Space lets the hero speak in a made-up language"],
      godot: godot(
        "Trim and Normalize",
        ["Import dock", "Edit"],
        IMPORT,
        [
          [
            "Press F6 and then Space.",
            RUN,
            { see: "Nothing for more than a second, then very small spikes." },
          ],
          ["Select recording.wav and open the Import dock.", IMPORTS],
          ["Switch Trim and Normalize on.", "Import dock ▸ Edit"],
          ["Press Reimport.", "Import dock ▸ Reimport"],
          ["Press F6 and Space again.", RUN, { see: "Large spikes at once." }],
        ],
        "The voice begins in the moment in which you press Space.",
        [
          [
            "Nothing has changed.",
            "Reimport was not pressed. A star beside the word shows open changes.",
          ],
          [
            "Now I hear noise.",
            "Normalize also raises the noise of the recording. Record again, closer to the microphone.",
          ],
        ],
        {
          notes:
            "The file on your disk stays as it is. Godot only keeps the changed version for the game.",
        },
      ),
      q: quiz(
        "What does Normalize do?",
        "It raises everything until the loudest place is as loud as possible",
        ["It makes all sounds equally long", "It removes noise"],
        "The differences inside of the file stay. Quiet places are still quieter than loud ones.",
      ),
    },
  },

  "sound-in-godot-6": {
    task: "Mix with buses",
    goal: "Send music and effects through two channels, and make the music quieter.",
    why: "In a real game there are hundreds of sounds. With buses you mix all of them with a few sliders.",
    result: "Coins that are clear, with quiet music behind them.",
    pre,
    godot: godot(
      "Audio buses",
      ["Bottom panel", "Audio", "Add Bus"],
      BUSES,
      [
        [
          "Press F6 and collect the coins.",
          RUN,
          { see: "The coins hardly stand out from the music." },
        ],
        ["Open Audio and press Add Bus twice.", PANEL],
        ["Name the new buses Music and Effects.", PANEL],
        [
          "Pull the slider of Music down to about −12 dB.",
          "Bottom panel ▸ Audio ▸ Music",
        ],
        [
          "Select the player Music and choose the bus Music. Choose Effects for CoinSound.",
          inspector("Bus"),
        ],
        [
          "Press F6 and collect the coins.",
          RUN,
          { see: "The spikes of the coins are much larger than the music." },
        ],
      ],
      "When you press M at the bus Music and start again, you only hear the coins.",
      [
        [
          "The slider changes nothing.",
          "The player still uses the bus Master. Look at Bus in the Inspector.",
        ],
        [
          "My buses are gone.",
          "They are in the file default_bus_layout.tres. Do not delete or rename it.",
        ],
      ],
      {
        notes:
          'A menu can move the same slider: AudioServer.set_bus_volume_db(AudioServer.get_bus_index("Music"), -12.0)',
      },
    ),
    q: quiz(
      "What does −6 dB mean?",
      "About half as strong as before",
      ["Six times quieter", "The sound is off"],
      "Decibels do not count evenly. Each −6 halves the signal again, and 0 leaves the sound as it is.",
      3,
    ),
    second: {
      task: "Let the music make room",
      goal: "Lower the music by itself while somebody speaks.",
      why: "Players must understand voices. Nobody should have to move sliders for it.",
      result: "Music that steps back, and returns after the voice.",
      pre: [...pre, "Space lets the hero speak in a made-up language"],
      godot: godot(
        "Compressor with Sidechain",
        ["Bottom panel", "Audio", "Add Effect"],
        EFFECTS,
        [
          [
            "Press F6, wait a second and press Space.",
            RUN,
            { see: "Voice and music fight with each other." },
          ],
          [
            "Open Audio, press Add Effect at the bus Music, and choose Compressor.",
            PANEL,
          ],
          [
            "Click Compressor and set Sidechain to Voice.",
            inspector("Sidechain"),
          ],
          [
            "Set Threshold to −40, Ratio to 12 and Release to 600.",
            inspector("Threshold, Ratio and Release"),
          ],
          [
            "Press F6 and Space again.",
            RUN,
            { see: "After the voice, the music grows again slowly." },
          ],
        ],
        "Without the voice, the music is as loud as before.",
        [
          [
            "The music does not react.",
            "The voice has to play on the bus Voice, and Sidechain needs the same name.",
          ],
          [
            "The music jumps back suddenly.",
            "Raise Release. It is the time that the music takes to return.",
          ],
        ],
      ),
      q: quiz(
        "On which bus does the compressor lie?",
        "On the one that has to get quieter: Music",
        ["On the one that is heard: Voice", "On Master"],
        "The effect changes its own bus. With Sidechain it only listens to the other one.",
        3,
      ),
    },
  },

  "sound-in-godot-7": {
    task: "Place a fire in the world",
    goal: "Let a fire crackle at its place, louder when you are near.",
    why: "Sound can show the way. Players find a fire or an enemy before they see it.",
    result: "A fire that moves from the right ear to the left one.",
    pre,
    godot: godot(
      "AudioStreamPlayer2D",
      ["Scene dock", "Fire", "+", "AudioStreamPlayer2D"],
      D + "classes/class_audiostreamplayer2d.html",
      [
        ["Select Fire.", "Scene dock ▸ Fire"],
        [
          "Add an AudioStreamPlayer2D named Crackle, drag fire.wav onto Stream and switch Autoplay on.",
          plus("Fire"),
        ],
        [
          "Set Max Distance to 700. Attenuation shows as a line how the sound fades with the distance.",
          inspector("Max Distance"),
        ],
        [
          "Select fire.wav, set Loop Mode to Forward in the Import dock, and press Reimport.",
          IMPORTS,
        ],
        [
          "Press F6 and walk past the fire, best with headphones.",
          RUN,
          {
            see: "First the lower half of the dark box is larger, and behind the fire the upper one.",
          },
        ],
      ],
      "At the fire it is loudest, and in the middle between both ears.",
      [
        [
          "It is equally loud everywhere.",
          "This is an AudioStreamPlayer without 2D. It has no place in the world.",
        ],
        [
          "I hear nothing at all.",
          "The fire is further away than Max Distance from the middle of the screen.",
        ],
      ],
    ),
    q: quiz(
      "Where is your ear in a 2D game?",
      "In the middle of the screen",
      ["Always at the hero", "In the corner on the left"],
      "Here the camera follows the hero, so it is the same. For another place, add an AudioListener2D.",
      3,
    ),
    second: {
      task: "Give the cave an echo",
      goal: "Send the steps through an echo while the hero is in the cave.",
      why: "The same step tells of a meadow or of a huge hall. Only the echo is different.",
      result: "Dry steps outside, and a long echo inside.",
      pre,
      godot: godot(
        "Reverb and Audio Bus Override",
        ["Inspector", "Audio Bus", "Override"],
        D + "tutorials/audio/audio_streams.html#reverb-buses",
        [
          [
            "Press F6 and walk into the cave.",
            RUN,
            { see: "All steps look and sound the same." },
          ],
          ["Open Audio, press Add Bus and name the bus Cave.", PANEL],
          [
            "Press Add Effect at Cave and choose Reverb.",
            "Bottom panel ▸ Audio ▸ Cave",
          ],
          [
            "Select Inside, the area in the cave. Open Audio Bus, switch Override on and choose Cave.",
            inspector("Audio Bus ▸ Override and Name"),
          ],
          [
            "Select Steps and switch 1 on in Area Mask. Without it, the player does not look for areas.",
            inspector("Area Mask"),
          ],
          [
            "Press F6 and walk into the cave.",
            RUN,
            { see: "In the cave, each step has a long tail." },
          ],
        ],
        "Outside of the cave the steps are dry again.",
        [
          [
            "There is no echo.",
            "Area Mask of Steps is still empty. This is the usual setting, and easy to miss.",
          ],
          [
            "The echo never stops.",
            "Room Size and Feedback of the Reverb are very high. Make them smaller.",
          ],
        ],
      ),
      q: quiz(
        "Which player can be changed by an area?",
        "AudioStreamPlayer2D and AudioStreamPlayer3D",
        ["Only AudioStreamPlayer", "Every player with Autoplay"],
        "Only players with a place in the world can be inside of an area.",
      ),
    },
  },

  "sound-in-godot-8": {
    task: "Hear in 3D",
    goal: "Give a robot a motor that you can hear all around you.",
    why: "In 3D the player sees only a part of the world. The ears hear all of it.",
    result: "A hum that wanders around your head.",
    pre: [pre[0], "Headphones, if you have some"],
    godot: godot(
      "AudioStreamPlayer3D",
      ["Scene dock", "Robot", "+", "AudioStreamPlayer3D"],
      D + "classes/class_audiostreamplayer3d.html",
      [
        [
          "Press F6 and wait until the robot leaves the picture.",
          RUN,
          { see: "You do not know where it is." },
        ],
        [
          "Add an AudioStreamPlayer3D to Robot and name it Motor.",
          plus("Robot"),
        ],
        [
          "Drag motor.wav onto Stream and switch Autoplay on.",
          inspector("Stream and Autoplay"),
        ],
        [
          "Press F6 and close your eyes.",
          RUN,
          { see: "The two halves of the dark box take turns." },
        ],
      ],
      "You can point at the robot with closed eyes.",
      [
        [
          "The sound stays in the middle.",
          "The player is not below Robot, so it does not move with it.",
        ],
        [
          "I cannot tell front from back.",
          "Two loudspeakers can only show left and right. Many games also make sounds from behind a little duller.",
        ],
      ],
    ),
    q: quiz(
      "Who listens in a 3D scene?",
      "The active camera",
      ["The nearest wall", "The first node of the scene"],
      "For a character that is seen from behind, you can put an AudioListener3D at its head instead.",
    ),
    second: {
      task: "Let a sound fade with the distance",
      goal: "Set how far a sound reaches.",
      why: "The reach tells how large something is. A mouse and a dragon must not be heard equally far.",
      result: "A robot that is silent at 22 metres.",
      pre: [pre[0], pre[1]],
      godot: godot(
        "Attenuation",
        ["Inspector", "Unit Size"],
        D + "classes/class_audiostreamplayer3d.html",
        [
          [
            "Press F6 and watch the distance above.",
            RUN,
            { see: "Even at 25 metres you still hear the motor." },
          ],
          ["Select Motor and set Unit Size to 3.", inspector("Unit Size")],
          ["Set Max Distance to 22.", inspector("Max Distance")],
          [
            "Press F6 and watch again.",
            RUN,
            { see: "The band gets thin quickly, and disappears at 22 metres." },
          ],
        ],
        "Between 22 and 25 metres it is completely silent.",
        [
          [
            "The sound is gone suddenly.",
            "Max Distance is much too small for this Unit Size. Raise it, or lower Unit Size.",
          ],
          [
            "Near the robot it is far too loud.",
            "Max dB sets the upper limit. Lower it a little.",
          ],
        ],
      ),
      q: quiz(
        "What does a Max Distance also save?",
        "Work, because sounds that nobody hears are not mixed",
        ["Pictures, because the robot is not drawn", "Nothing"],
        "In a large world with hundreds of sounds, this is one of the most important settings.",
        3,
      ),
    },
  },

  "sound-in-godot-9": {
    task: "Let the music feel the danger",
    goal: "Fade in drums when an enemy is near.",
    why: "Music steers feelings. When it follows the game, players notice a danger before they can name it.",
    result: "Calm music that gets drums near the slime.",
    pre,
    godot: godot(
      "AudioStreamSynchronized",
      ["Script", "music.gd"],
      D + "classes/class_audiostreamsynchronized.html",
      [
        [
          "Press F6 and walk to the slime.",
          RUN,
          { see: "The music does not change." },
        ],
        [
          "Select Music and give it a script. Put two pieces into one stream.",
          "Script ▸ music.gd",
          gd(lines(c.layers, 3, 11)),
        ],
        [
          "Let danger grow to 1 while the slime is near, and fall to 0 otherwise.",
          "Script ▸ music.gd",
          gd(lines(c.layers, 13, 15)),
        ],
        [
          "Use danger as the volume of the drums.",
          "Script ▸ music.gd ▸ _process",
          gd(lines(c.layers, 16, 16)),
        ],
        [
          "Press F6, go to the slime and away again.",
          RUN,
          { see: "Near the slime, even spikes of the drums appear." },
        ],
      ],
      "The drums always fit the beat, no matter when you arrive.",
      [
        [
          "The two pieces are not in time.",
          "Both files need the same length and speed. These two have 4 bars with 120 beats a minute.",
        ],
        [
          "The drums switch on suddenly.",
          "move_toward is missing, so danger jumps from 0 to 1.",
        ],
      ],
      { panel: "Script editor" },
    ),
    q: quiz(
      "Why do the drums run along silently?",
      "Then they are at the right beat when they are needed",
      ["Silent sounds are free of charge", "Godot cannot stop them"],
      "If they started only near the slime, they would begin somewhere in the bar.",
      3,
    ),
    second: {
      task: "Change the music on the beat",
      goal: "Switch between calm and battle music at the next bar.",
      why: "A change in the middle of a bar sounds like a fault. Waiting for a moment makes it sound planned.",
      result: "Battle music that starts exactly on the beat.",
      pre: [...pre, "Space starts and ends the fight"],
      godot: godot(
        "AudioStreamInteractive",
        ["Script", "music.gd"],
        D + "classes/class_audiostreaminteractive.html",
        [
          [
            "Press F6 and then Space.",
            RUN,
            { see: "“Fight!” appears, but the music stays calm." },
          ],
          [
            "Select Music and give it a script. Put both pieces into one stream as clips.",
            "Script ▸ music.gd",
            gd(lines(c.switcher, 3, 12)),
          ],
          [
            "Say for both ways how to change: at the next bar, to the start, blended for one beat.",
            "Script ▸ music.gd ▸ _ready",
            gd(lines(c.switcher, 13, 19)),
          ],
          [
            "Write the function that the game calls.",
            "Script ▸ music.gd",
            gd(lines(c.switcher, 21, 22)),
          ],
          [
            "Press F6. Start the fight and end it, at any moment.",
            RUN,
            { see: "The change waits for the bar." },
          ],
        ],
        "However you press Space, the music never stumbles.",
        [
          [
            "It changes at once, in the middle of the bar.",
            "Godot does not know the beat. In the Import dock of the OGG file, set BPM to 120 and Bar Beats to 4.",
          ],
          [
            "It waits too long.",
            "One bar at 120 beats a minute takes 2 seconds. With TRANSITION_FROM_TIME_NEXT_BEAT it is half a second.",
          ],
        ],
        { panel: "Script editor" },
      ),
      q: quiz(
        "The hero is hit. Should the hit sound wait for the beat as well?",
        "No, effects have to come at once",
        ["Yes, everything has to be on the beat", "Only in 3D"],
        "The ear notices a late hit very quickly. Only music may wait.",
      ),
    },
  },

  "sound-in-godot-10": {
    task: "Make music smaller",
    goal: "Compress a piece of music and measure what you save.",
    why: "Sound is often a large part of a game. Smaller files load faster, above all on phones.",
    result: "139 instead of 1378 kilobytes, for the same music.",
    pre,
    godot: godot(
      "Compress Mode",
      ["Import dock", "Compress", "Mode"],
      IMPORT,
      [
        [
          "Press F6 and read the number above.",
          RUN,
          { see: "1378 KB for 8 seconds." },
        ],
        [
          "Select music.wav, open the Import dock and switch Force ▸ Mono on. Both channels are the same here.",
          IMPORTS,
        ],
        [
          "Set Compress ▸ Mode to Quite OK Audio and press Reimport. New files already get this setting.",
          "Import dock ▸ Compress",
        ],
        [
          "Press F6 and listen closely.",
          RUN,
          { see: "139 KB, a tenth of it." },
        ],
      ],
      "The number is ten times smaller, and you hardly hear a difference.",
      [
        [
          "My music sounds flat now.",
          "Mono throws away the difference between left and right. Leave it off for music with real stereo.",
        ],
        [
          "Which form should I use?",
          "OGG for long music, WAV with Quite OK Audio for short sounds. OGG needs more work while it plays.",
        ],
      ],
    ),
    q: quiz(
      "Which file is a good choice for 3 minutes of music?",
      "OGG",
      ["WAV without compression", "Many small WAV files"],
      "Without compression it would take about 30 megabytes. As OGG it is often a tenth of that or less.",
    ),
    second: {
      task: "Tame a rain of coins",
      goal: "Replace dozens of sound players with one.",
      why: "Too many sounds at once cost work, and they do not sound like more, only like noise.",
      result: "One player, six voices and a clean sound.",
      pre,
      godot: godot(
        "Max Polyphony",
        ["Inspector", "Max Polyphony"],
        PLAYER,
        [
          [
            "Turn the volume of your computer down first. Then press F6.",
            RUN,
            {
              see: "About 30 players, and a dark box that is full to the edge.",
            },
          ],
          [
            "Add an AudioStreamPlayer to Main, name it Coins, and drag coin.wav onto Stream.",
            plus("Main"),
          ],
          [
            "Set Volume dB to −15 and Max Polyphony to 6.",
            inspector("Volume dB and Max Polyphony"),
          ],
          [
            "Open main.gd and replace the inside of ring.",
            "Script ▸ main.gd ▸ ring",
            gd("func ring():\n\t$Coins.play()"),
          ],
          [
            "Press F6 again.",
            RUN,
            { see: "One player, and spikes that stay inside of the box." },
          ],
        ],
        "The number above stays at 1, no matter how many coins fall.",
        [
          [
            "Only single coins can be heard.",
            "Max Polyphony is still 1, so each coin cuts off the one before it.",
          ],
          [
            "It still sounds broken.",
            "The sum is too loud. When you double the voices, lower the volume by about 6 dB.",
          ],
        ],
      ),
      q: quiz(
        "What happens when all six voices are busy and a seventh coin comes?",
        "The oldest voice stops, and the new coin is played",
        ["The game waits", "The seventh coin is louder"],
        "The oldest one has nearly faded out by then. So nobody notices it.",
        3,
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
