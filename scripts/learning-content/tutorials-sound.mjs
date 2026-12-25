// Tutorials: the second half of Game Audio Basics.
// Every Unity and Godot script here was run in Unity 6.3 and Godot 4.8 before it
// was added, and the sound that came out was measured. The Unreal steps follow
// Epic's 5.4 documentation and were not run.
import { G, noVisual, UE } from "./tutorials-c.mjs";

const U = "https://docs.unity3d.com/6000.3/Documentation/";
const source = ["Inspector", "Add Component", "Audio Source"];
const loop =
  "Click the WAV in the FileSystem dock. Set Loop Mode to Forward and press Reimport.";

export default {
  "game-audio-basics-4": {
    task: "Give a sound a place",
    goal: "Put a campfire sound in your level that gets quieter as the player walks away.",
    why: "Players hear where things are before they see them. A sound with a place can lead them to a campfire or warn them about an enemy.",
    result:
      "A campfire that is loud up close, silent far away, and heard on the correct side.",
    visual: noVisual(
      "sounds with a place",
      "draw your level from above and make a circle around each thing that should be heard. The circle shows how far its sound reaches.",
    ),
    unity: {
      name: "Spatial Blend",
      at: [["Inspector", "Audio Source", "Spatial Blend"]],
      panel: "Inspector",
      docs: U + "Manual/class-AudioSource.html",
      steps: [
        [
          "Add a Cube named Campfire and give it an Audio Source.",
          "Inspector ▸ Add Component ▸ Audio Source",
        ],
        [
          "Drag a short looping sound into the first field. Unity 6.3 calls it Audio Generator. Turn on Loop.",
          "Inspector ▸ Audio Source",
        ],
        [
          "Move Spatial Blend all the way to 3D.",
          "Inspector ▸ Audio Source ▸ Spatial Blend",
        ],
        [
          "Open 3D Sound Settings. Set Volume Rolloff to Linear Rolloff, Min Distance to 3 and Max Distance to 15.",
          "Inspector ▸ Audio Source ▸ 3D Sound Settings",
        ],
        [
          "Create a script named Walk and add it to the Main Camera. The camera has the Audio Listener: the ears of the game.",
          "Code editor",
          {
            code: [
              "csharp",
              "using UnityEngine;\nusing UnityEngine.InputSystem;\n\npublic class Walk : MonoBehaviour\n{\n    [SerializeField] float speed = 5;\n\n    void Update()\n    {\n        var way = 0;\n        if (Keyboard.current.aKey.isPressed) way -= 1;\n        if (Keyboard.current.dKey.isPressed) way += 1;\n        transform.position += Vector3.right * way * speed * Time.deltaTime;\n    }\n}",
            ],
          },
        ],
        [
          "Play with headphones. Walk away with D and back with A.",
          "Toolbar ▸ Play",
        ],
      ],
      check:
        "Walk right and the campfire moves to your left ear and gets quieter. After 15 metres it is silent.",
      mistakes: [
        [
          "The sound is equally loud everywhere.",
          "Spatial Blend is still on 2D.",
        ],
        [
          "It never goes silent.",
          "With Logarithmic Rolloff a sound stays a little audible past Max Distance. Choose Linear Rolloff.",
        ],
      ],
    },
    unreal: {
      name: "Sound Attenuation",
      at: [["Content Browser", "Add", "Audio", "Sound Attenuation"]],
      panel: "Content Browser and Details",
      docs: UE("sound-attenuation-in-unreal-engine"),
      steps: [
        [
          "Turn on Looping for the campfire sound and drag it into the level.",
          "Content Browser ▸ double-click the sound ▸ Looping",
        ],
        [
          "Create a Sound Attenuation asset.",
          "Content Browser ▸ Add ▸ Audio ▸ Sound Attenuation",
        ],
        [
          "Set Inner Radius to 300 and Falloff Distance to 1200. That is 3 and 12 metres.",
          "Details panel ▸ Attenuation (Volume)",
        ],
        [
          "Select the sound in the level and choose your asset.",
          "Details panel ▸ Attenuation ▸ Attenuation Settings",
        ],
        [
          "Play with headphones and walk around it.",
          "Level Editor toolbar ▸ Play",
        ],
      ],
      check:
        "The sound gets quieter as you walk away and is silent after 15 metres.",
      mistakes: [
        [
          "The sound comes from everywhere.",
          "Use a mono sound and keep Enable Spatialization on.",
        ],
      ],
      v: false,
    },
    godot: {
      name: "AudioStreamPlayer3D",
      at: [["Scene dock", "+", "AudioStreamPlayer3D"]],
      panel: "Scene dock and Inspector",
      docs: G + "classes/class_audiostreamplayer3d.html",
      steps: [
        [loop, "Import dock ▸ Loop Mode ▸ Forward"],
        [
          "Add a Node3D named Campfire with an AudioStreamPlayer3D. Drag the WAV into Stream and turn on Autoplay.",
          "Scene dock ▸ + ▸ AudioStreamPlayer3D",
        ],
        [
          "Set Unit Size to 3 and Max Distance to 15.",
          "Inspector ▸ AudioStreamPlayer3D ▸ Max Distance",
        ],
        [
          "Attach this script to the Camera3D. The camera is the ears of the game.",
          "Script editor",
          {
            code: [
              "gdscript",
              'extends Camera3D\n\n@export var speed := 5.0\n\nfunc _process(delta):\n\tposition.x += Input.get_axis("ui_left", "ui_right") * speed * delta',
            ],
          },
        ],
        [
          "Run with headphones. Walk with the left and right arrow keys.",
          "Run bar ▸ Run Current Scene (F6)",
        ],
      ],
      check:
        "Walk right and the campfire moves to your left ear and gets quieter. After 15 metres it is silent.",
      mistakes: [
        [
          "The sound plays once and stops.",
          "Set Loop Mode in the Import dock and press Reimport.",
        ],
        [
          "It is equally loud everywhere.",
          "You used AudioStreamPlayer. Only AudioStreamPlayer2D and AudioStreamPlayer3D have a place.",
        ],
      ],
    },
    q: [
      "choice",
      "You hear the campfire in your left ear. Where is it?",
      [
        "To the left of the camera",
        "To the right of the camera",
        "Exactly in front of the camera",
      ],
      0,
      "The game compares the place of the sound with the place of the camera, and plays it louder on that side.",
      3,
    ],
  },

  "game-audio-basics-5": {
    task: "Fade the music",
    goal: "Change from calm music to battle music in two seconds, without a gap or a click.",
    why: "Music that stops suddenly breaks the mood. A crossfade turns one track down while the other comes up.",
    result: "One key that moves the music smoothly between two tracks.",
    visual: noVisual(
      "music fades",
      "write down the places in your game where the music should change, and how fast each change should be.",
    ),
    unity: {
      name: "AudioSource.volume",
      at: [source, ["Inspector", "Audio Source", "Volume"]],
      panel: "Inspector and Code editor",
      docs: U + "Manual/class-AudioSource.html",
      steps: [
        [
          "Create an empty object named Music with two empty children named Calm and Battle.",
          "Hierarchy ▸ Right-click ▸ Create Empty",
        ],
        [
          "Give both children an Audio Source with their own music. Turn on Play On Awake and Loop.",
          "Inspector ▸ Add Component ▸ Audio Source",
        ],
        [
          "Create a script named MusicFade and add it to Music.",
          "Code editor",
          {
            code: [
              "csharp",
              "using UnityEngine;\nusing UnityEngine.InputSystem;\n\npublic class MusicFade : MonoBehaviour\n{\n    [SerializeField] AudioSource calm;\n    [SerializeField] AudioSource battle;\n    [SerializeField] float fadeSeconds = 2;\n    bool inBattle;\n    float mix;\n\n    void Update()\n    {\n        if (Keyboard.current.spaceKey.wasPressedThisFrame) inBattle = !inBattle;\n        mix = Mathf.MoveTowards(mix, inBattle ? 1 : 0, Time.deltaTime / fadeSeconds);\n        calm.volume = 1 - mix;\n        battle.volume = mix;\n    }\n}",
            ],
          },
        ],
        ["Drag Calm and Battle into the two fields.", "Inspector ▸ Music Fade"],
        [
          "Play and press Space. Press it again in the middle of a fade.",
          "Toolbar ▸ Play",
        ],
      ],
      check:
        "The music changes in two seconds. A second press turns the fade around without a jump.",
      mistakes: [
        [
          "Both tracks play at full volume.",
          "Drag Calm and Battle into the fields of Music Fade.",
        ],
        [
          "The new track starts in the middle.",
          "That is on purpose: both tracks run together, so they stay in time. Use tracks of the same length.",
        ],
      ],
    },
    unreal: {
      name: "Fade In and Fade Out",
      at: [["Event Graph", "Drag from the Audio component", "Fade In"]],
      panel: "Blueprint editor",
      docs: UE("BlueprintAPI/Audio/Components/Audio/FadeIn"),
      steps: [
        [
          "Make an Actor Blueprint named BP_Music with two Audio components named Calm and Battle.",
          "Blueprint editor ▸ Components ▸ Add ▸ Audio",
        ],
        [
          "Choose a looping sound for each. Turn off Auto Activate for Battle.",
          "Details panel ▸ Activation ▸ Auto Activate",
        ],
        [
          "Fade one out and the other in.",
          "Event Graph",
          {
            code: [
              "blueprint",
              "Custom Event StartBattle\n  → Calm: Fade Out (Fade Out Duration 2.0, Fade Volume Level 0.0)\n  → Battle: Fade In (Fade in Duration 2.0, Fade Volume Level 1.0)\nCustom Event EndBattle\n  → Battle: Fade Out (2.0, 0.0)\n  → Calm: Fade In (2.0, 1.0)",
            ],
          },
        ],
        [
          "Put BP_Music in the level and call StartBattle when the fight starts.",
          "Event Graph",
        ],
        ["Play and start a fight.", "Level Editor toolbar ▸ Play"],
      ],
      check: "The calm music fades out while the battle music fades in.",
      mistakes: [
        [
          "The calm music starts from the beginning after a fight.",
          "Fade Out to 0 stops a sound. Use Adjust Volume with 0.01 to keep it running.",
        ],
      ],
      v: false,
    },
    godot: {
      name: "volume_db",
      at: [["Inspector", "AudioStreamPlayer", "Volume dB"]],
      panel: "Inspector and Script editor",
      docs: G + "tutorials/audio/audio_streams.html",
      steps: [
        [loop, "Import dock ▸ Loop Mode ▸ Forward"],
        [
          "Add a Node named Music with two AudioStreamPlayers named Calm and Battle.",
          "Scene dock ▸ + ▸ AudioStreamPlayer",
        ],
        [
          "Give each its own track in Stream and turn on Autoplay for both.",
          "Inspector ▸ AudioStreamPlayer ▸ Autoplay",
        ],
        [
          "Attach this script to Music.",
          "Script editor",
          {
            code: [
              "gdscript",
              'extends Node\n\n@export var fade_seconds := 2.0\nvar battle := false\nvar mix := 0.0\n\nfunc _process(delta):\n\tif Input.is_action_just_pressed("ui_accept"): battle = not battle\n\tmix = move_toward(mix, 1.0 if battle else 0.0, delta / fade_seconds)\n\t$Calm.volume_db = linear_to_db(1 - mix)\n\t$Battle.volume_db = linear_to_db(mix)',
            ],
          },
        ],
        [
          "Run and press Space. Press it again in the middle of a fade.",
          "Run bar ▸ Run Current Scene (F6)",
        ],
      ],
      check:
        "The music changes in two seconds. A second press turns the fade around without a jump.",
      mistakes: [
        [
          "The fade is silent for a long time and then jumps up.",
          "Decibels are not a straight line. Fade a number from 0 to 1 and use linear_to_db, as the script does.",
        ],
        [
          "The new track starts in the middle.",
          "That is on purpose: both tracks run together, so they stay in time. Use tracks of the same length.",
        ],
      ],
    },
    q: [
      "choice",
      "What happens to the two tracks in the middle of a crossfade?",
      [
        "Both play at about half volume",
        "Both are silent",
        "Both play at full volume",
      ],
      0,
      "One track goes down while the other comes up, so in the middle they meet at about half.",
      3,
    ],
  },

  "game-audio-basics-6": {
    task: "Pause and mute",
    goal: "Pause the game sounds while the music keeps playing, and add a key that mutes everything.",
    why: "An engine that keeps roaring on the pause screen feels broken. And many players need to silence a game quickly.",
    result: "P pauses the game and its sounds. M mutes everything.",
    visual: noVisual(
      "pausing sounds",
      "make two lists: sounds that should stop on the pause screen, and sounds that should go on.",
    ),
    unity: {
      name: "AudioListener.pause",
      at: [["Code editor", "AudioListener.pause"]],
      panel: "Code editor and Inspector",
      docs: U + "ScriptReference/AudioListener-pause.html",
      steps: [
        [
          "Add two objects with a looping Audio Source: Music, and Engine for a sound of the game.",
          "Inspector ▸ Add Component ▸ Audio Source",
        ],
        [
          "Create a script named PauseSound and add it to an empty object named Pause.",
          "Code editor",
          {
            code: [
              "csharp",
              "using UnityEngine;\nusing UnityEngine.InputSystem;\n\npublic class PauseSound : MonoBehaviour\n{\n    [SerializeField] AudioSource music;\n\n    void Start() => music.ignoreListenerPause = true;\n\n    void Update()\n    {\n        if (Keyboard.current.pKey.wasPressedThisFrame)\n        {\n            AudioListener.pause = !AudioListener.pause;\n            Time.timeScale = AudioListener.pause ? 0 : 1;\n        }\n        if (Keyboard.current.mKey.wasPressedThisFrame)\n            AudioListener.volume = AudioListener.volume > 0 ? 0 : 1;\n    }\n}",
            ],
          },
        ],
        ["Drag Music into the Music field.", "Inspector ▸ Pause Sound ▸ Music"],
        ["Play. Press P twice, then M twice.", "Toolbar ▸ Play"],
      ],
      check:
        "With P the engine stops, the music goes on, and the engine continues where it stopped. With M everything is silent.",
      mistakes: [
        [
          "The music stops too.",
          "Drag Music into the field. The script sets ignoreListenerPause for it.",
        ],
        [
          "The next scene starts silent or frozen.",
          "AudioListener.pause, AudioListener.volume and Time.timeScale stay as they are. Set them back before you load a scene.",
        ],
      ],
    },
    unreal: {
      name: "Set Game Paused",
      at: [["Event Graph", "Right-click", "Set Game Paused"]],
      panel: "Event Graph and Sound Class",
      docs: UE("BlueprintAPI/Game/SetGamePaused"),
      steps: [
        [
          "Open the Sound Class of your music and turn on Is UISound. Sounds of this class go on while the game is paused.",
          "Content Browser ▸ SC_Music ▸ Details panel",
        ],
        [
          "In the Player Controller, pause and continue with P. Turn on Execute when Paused for the key.",
          "Event Graph",
          {
            code: [
              "blueprint",
              "Keyboard Event P (Execute when Paused ✓)\n  → Flip Flop\n      A → Set Game Paused (✓)\n      B → Set Game Paused (✗)",
            ],
          },
        ],
        [
          "Mute with M by setting the volume of your main Sound Class to 0.",
          "Event Graph",
          {
            code: [
              "blueprint",
              "Event BeginPlay → Push Sound Mix Modifier (Mix_Settings)\nKeyboard Event M (Execute when Paused ✓)\n  → Flip Flop\n      A → Set Sound Mix Class Override (Mix_Settings, SC_Main, Volume 0.0)\n      B → Set Sound Mix Class Override (Mix_Settings, SC_Main, Volume 1.0)",
            ],
          },
        ],
        ["Play and press P and M.", "Level Editor toolbar ▸ Play"],
      ],
      check:
        "P stops the game sounds but not the music. M silences everything.",
      mistakes: [
        [
          "P does not continue the game.",
          "Turn on Execute when Paused for the key.",
        ],
        ["M does not mute the music.", "SC_Music must be a child of SC_Main."],
      ],
      v: false,
    },
    godot: {
      name: "Process Mode",
      at: [["Inspector", "Node", "Process", "Mode"]],
      panel: "Inspector and Script editor",
      docs: G + "tutorials/scripting/pausing_games.html",
      steps: [
        [
          "Add two AudioStreamPlayers with a looping sound and Autoplay: Music, and Engine for a sound of the game.",
          "Scene dock ▸ + ▸ AudioStreamPlayer",
        ],
        [
          "Set Process Mode of Music to Always, so it goes on while the game is paused.",
          "Inspector ▸ Node ▸ Process ▸ Mode",
        ],
        [
          "Add a Node named Pause, also with Process Mode Always, and attach this script.",
          "Script editor",
          {
            code: [
              "gdscript",
              "extends Node\n\nfunc _unhandled_key_input(event):\n\tif not event.pressed or event.echo: return\n\tif event.keycode == KEY_P:\n\t\tget_tree().paused = not get_tree().paused\n\telif event.keycode == KEY_M:\n\t\tAudioServer.set_bus_mute(0, not AudioServer.is_bus_mute(0))",
            ],
          },
        ],
        [
          "Run. Press P twice, then M twice.",
          "Run bar ▸ Run Current Scene (F6)",
        ],
      ],
      check:
        "With P the engine stops, the music goes on, and the engine continues where it stopped. With M everything is silent.",
      mistakes: [
        [
          "P pauses the game but does not continue it.",
          "The Pause node must have Process Mode Always. Otherwise it is paused too.",
        ],
        ["The music stops too.", "Set Process Mode of Music to Always."],
      ],
    },
    q: [
      "choice",
      "What is the difference between pausing and muting a sound?",
      [
        "A paused sound stops and continues later. A muted sound plays on, but you cannot hear it",
        "There is no difference",
        "A muted sound starts again from the beginning",
      ],
      0,
      "Mute only turns the volume to nothing. Pause stops the sound at its place.",
      3,
    ],
  },

  "game-audio-basics-7": {
    task: "Save the volume",
    goal: "Give the player a slider for music and one for effects, and remember both the next time the game starts.",
    why: "Every player hears differently. If they must set the volume again at every start, they stop playing.",
    result: "Two sliders that change the sound at once and keep their place.",
    visual: noVisual(
      "volume settings",
      "draw a settings page with two sliders and write down good starting values for both.",
    ),
    unity: {
      name: "Exposed parameter",
      at: [
        ["Hierarchy", "Right-click", "UI", "Slider"],
        ["Audio Mixer", "Music", "Inspector", "Volume", "Right-click"],
      ],
      panel: "Audio Mixer and Inspector",
      docs: U + "ScriptReference/Audio.AudioMixer.SetFloat.html",
      steps: [
        [
          "Use the Audio Mixer with the groups Music and SFX from “Balance the mix”. Set the Output of each Audio Source to its group.",
          "Window ▸ Audio ▸ Audio Mixer",
        ],
        [
          "Select Music. Right-click Volume and choose Expose. Do the same for SFX.",
          "Inspector ▸ Attenuation ▸ Volume",
        ],
        [
          "Rename the two parameters to MusicVolume and SFXVolume.",
          "Audio Mixer ▸ Exposed Parameters",
        ],
        [
          "Add two sliders. Some versions call the menu UI (Canvas).",
          "Hierarchy ▸ Right-click ▸ UI ▸ Slider",
        ],
        [
          "Create a script named VolumeSetting and add it to both sliders.",
          "Code editor",
          {
            code: [
              "csharp",
              'using UnityEngine;\nusing UnityEngine.Audio;\nusing UnityEngine.UI;\n\npublic class VolumeSetting : MonoBehaviour\n{\n    [SerializeField] AudioMixer mixer;\n    [SerializeField] string parameter = "MusicVolume";\n\n    void Start()\n    {\n        var slider = GetComponent<Slider>();\n        slider.value = PlayerPrefs.GetFloat(parameter, 0.8f);\n        Change(slider.value);\n        slider.onValueChanged.AddListener(Change);\n    }\n\n    void Change(float amount)\n    {\n        var decibels = Mathf.Log10(Mathf.Max(amount, 0.0001f)) * 20;\n        mixer.SetFloat(parameter, decibels);\n        PlayerPrefs.SetFloat(parameter, amount);\n    }\n}',
            ],
          },
        ],
        [
          "Drag the mixer into Mixer. Set Parameter to MusicVolume on one slider and to SFXVolume on the other.",
          "Inspector ▸ Volume Setting",
        ],
        ["Play, move the sliders, stop, and play again.", "Toolbar ▸ Play"],
      ],
      check:
        "The sound changes while you move a slider. After a restart both sliders are where you left them.",
      mistakes: [
        [
          "“Exposed name does not exist” appears.",
          "The name in the Audio Mixer must be exactly the same as Parameter.",
        ],
        [
          "The slider changes nothing.",
          "Set the Output of the Audio Source to the Music group.",
        ],
      ],
    },
    unreal: {
      name: "Set Sound Mix Class Override",
      at: [["Event Graph", "Right-click", "Set Sound Mix Class Override"]],
      panel: "Widget Blueprint",
      docs: UE("BlueprintAPI/Audio/SetSoundMixClassOverride"),
      steps: [
        [
          "Make a Save Game Blueprint named BP_Settings with a Float named MusicVolume and a start value of 0.8. Add SFXVolume the same way.",
          "Content Browser ▸ Add ▸ Blueprint Class ▸ SaveGame",
        ],
        [
          "Make a Widget Blueprint with a Slider for the music.",
          "Widget editor ▸ Palette ▸ Slider",
        ],
        [
          "Load the settings when the widget opens.",
          "Event Graph",
          {
            code: [
              "blueprint",
              "Event Construct\n  → Does Save Game Exist (Settings)?\n      True → Load Game from Slot (Settings) → Cast to BP_Settings → Set Settings\n      False → Create Save Game Object (BP_Settings) → Set Settings\n  → Push Sound Mix Modifier (Mix_Settings)\n  → Set Sound Mix Class Override (Mix_Settings, SC_Music, Settings.MusicVolume)\n  → Slider: Set Value (Settings.MusicVolume)",
            ],
          },
        ],
        [
          "Change and save the volume when the slider moves.",
          "Details panel ▸ Events ▸ On Value Changed",
          {
            code: [
              "blueprint",
              "On Value Changed (Value)\n  → Set Sound Mix Class Override (Mix_Settings, SC_Music, Value)\n  → Set MusicVolume in Settings (Value)\n  → Save Game to Slot (Settings)",
            ],
          },
        ],
        [
          "Do the same for the effects with SC_SFX and SFXVolume.",
          "Event Graph",
        ],
        [
          "Play, move the sliders, stop, and play again.",
          "Level Editor toolbar ▸ Play",
        ],
      ],
      check: "After a restart both sliders are where you left them.",
      mistakes: [
        [
          "The slider changes nothing.",
          "Push the Sound Mix first, and check the Sound Class of the music.",
        ],
      ],
      v: false,
    },
    godot: {
      name: "ConfigFile",
      at: [["Bottom panel", "Audio", "Add Bus"], ["Script editor"]],
      panel: "Script editor and Audio panel",
      docs: G + "classes/class_configfile.html",
      steps: [
        [
          "Use the buses Music and SFX from “Balance the mix”.",
          "Bottom panel ▸ Audio ▸ Add Bus",
        ],
        [
          "Set Bus of your music player to Music, and of your effects to SFX.",
          "Inspector ▸ AudioStreamPlayer ▸ Bus",
        ],
        [
          "Add a VBoxContainer with two HSliders named MusicSlider and SFXSlider. Add a Label above each.",
          "Scene dock ▸ + ▸ HSlider",
        ],
        [
          "Attach this script to both sliders.",
          "Script editor",
          {
            code: [
              "gdscript",
              'extends HSlider\n\nconst FILE := "user://settings.cfg"\n@export var bus := "Music"\n\nfunc _ready():\n\tmax_value = 1\n\tstep = 0.01\n\tvar file := ConfigFile.new()\n\tfile.load(FILE)\n\tvalue = file.get_value("volume", bus, 0.8)\n\tapply(value)\n\tvalue_changed.connect(change)\n\nfunc apply(amount: float):\n\tAudioServer.set_bus_volume_db(AudioServer.get_bus_index(bus), linear_to_db(amount))\n\nfunc change(amount: float):\n\tapply(amount)\n\tvar file := ConfigFile.new()\n\tfile.load(FILE)\n\tfile.set_value("volume", bus, amount)\n\tfile.save(FILE)',
            ],
          },
        ],
        ["Set Bus of the second slider to SFX.", "Inspector ▸ Bus"],
        [
          "Run, move the sliders, close the game, and run again.",
          "Run bar ▸ Run Current Scene (F6)",
        ],
      ],
      check:
        "The sound changes while you move a slider. After a restart both sliders are where you left them.",
      mistakes: [
        [
          "Both sliders change the music.",
          "Set Bus of the second slider to SFX.",
        ],
        [
          "An error says that bus index -1 is out of bounds.",
          "The name in Bus must be exactly the same as in the Audio panel.",
        ],
      ],
    },
    q: [
      "choice",
      "Why does the code turn the slider value into decibels?",
      [
        "The mixer works in decibels, and a slider gives a number from 0 to 1",
        "Decibels take less space in the file",
        "Sliders cannot be saved without it",
      ],
      0,
      "Half on the slider is about -6 dB. The code changes one kind of number into the other.",
      3,
    ],
  },
};
