# Next steps

## Exact next task

Make the first complete course about cutscenes. No course in this category is complete yet. Godot and its recorder are ready.

1. Plan 8 lessons with two tasks each for a course Cutscenes in Godot: a first moving camera, cuts and shot sizes, moving figures with the AnimationPlayer, speech and subtitles, light and mood, sound at the right moment, a skip button and the way back into the game, and a finished scene. The Cinematics Lab of the app explains the same ideas and can be linked.
2. Write the projects and the tutorials, record a video for each task with English and Arabic subtitles, and make the files to download. Take `scripts/learning-content/physics.mjs` and its lessons as a pattern.
3. Write `content/courses/<course id>.txt`, and run `node scripts/content-status.mjs`. It names every part that is missing.
4. Then do the same for planning a game, the other category without a complete course.
5. If the owner allows the export templates of Godot (about 1 GB), record the last task of Godot 4 Fundamentals again with a finished program.

Still open from the steps before: subtitles in Unity, Unreal, Roblox Studio, GameMaker and Clickteam (section 21; each needs its own recorder, and Roblox the owner's permission), and tutorials for LMMS and REAPER (not installed, so ask the owner before downloading). The owner's own programs and settings stay as they are.

Also open: a second GDScript course, lighting, hitboxes, sound, optimization, large worlds, subtitles and animation in the other engines, Cascadeur (not installed, so ask the owner before downloading), a video for each of the 18 diagrams and 23 game styles, and one each for the idea tab and the Hitboxes part of the Physics Lab.

[VIDEO_STATUS.md](VIDEO_STATUS.md) lists the tasks without a video.

Publishing version 0.10.0 is in [RELEASE_0.10.0.md](RELEASE_0.10.0.md) and waits for the owner.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 076.
