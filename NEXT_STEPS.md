# Next steps

## Exact next task

Write and record the course about subtitles and accessibility in Godot, step 15 in section 32 of [EXPANSION_BRIEF.md](EXPANSION_BRIEF.md). Read its section 21 first.

1. Make a list of the points of the brief, and one task for each: subtitles for dialogues and cutscenes, who is speaking, timing, style, text sizes, background, languages, Arabic from right to left, captions for sounds, settings, and the file formats SRT, WebVTT and JSON.
2. The sounds of the sound course can be used again (`scripts/learning-content/sounds.mjs`, with its made-up language), and the recorder keeps the sound (`sound: true`).
3. The brief asks for examples in Unity, Unreal, Roblox Studio, GameMaker and Clickteam, too. Recording those needs their own recorders, and for Roblox the owner's permission.
4. Do it like the last courses: scenes as text in `scripts/learning-content/`, lessons in a `tutorials-*.mjs`, videos in `scripts/videos/godot/lessons/`. `pieces` in `moves.mjs` turns the changes of a script into steps, and `lineWith` finds the lines for a yellow frame by their text. Do not count lines by hand.
5. After recording, look at the whole video (`pair.sh`), and check the tab row at the end for a red or yellow Debugger.

Still open from the steps before: character modeling (section 13), reducing polygons, decimation, retopology (section 18) and animation (section 19), all with a recorder for Blender, made with Blender's own Python, in a separate folder for its settings; and tutorials for Audacity (installed here), LMMS and REAPER (not installed, so ask the owner before downloading). The owner's own programs and settings stay as they are.

Also open: a second GDScript course, lighting, hitboxes, sound, optimization and large worlds in the other engines, a video for each of the 18 diagrams and 23 game styles, and one each for the idea tab and the Hitboxes part of the Physics Lab.

[VIDEO_STATUS.md](VIDEO_STATUS.md) lists the tasks without a video.

Publishing version 0.10.0 is in [RELEASE_0.10.0.md](RELEASE_0.10.0.md) and waits for the owner.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 066.
