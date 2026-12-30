# Next steps

## Exact next task

Complete the course Mobile Game Development. It is not complete, and can be made in Godot with the recorder that exists, which can touch and drag with a finger now.

1. Look at its four old lessons and at what UI/UX for Games and Optimization in Godot teach about touch, screen shapes and speed already. Then plan 8 lessons with two tasks each around one small game for the phone: a screen held upright, taps and swipes, areas that the camera or a gesture bar covers, short rounds, going to the background and coming back, saving, the battery and the speed, and a check on several screen sizes. Building the finished app needs the export templates (see 4) and the Android tools, so ask the owner first, or leave that part to the text.
2. Record the videos with English and Arabic subtitles, and make the projects to download.
3. Write `content/courses/<course id>.txt`, and run `node scripts/content-status.mjs`. It names every part that is missing. When old lessons are replaced, add the course to `oldLesson` in `scripts/learning-content/build.mjs`, empty its old pictures in `src/features/learning/device-data.json` and `guest-data.json`, and run `node scripts/art/make-terms.mjs` before the build when there is a new diagram.
4. If the owner allows the export templates of Godot (about 1 GB), record the last task of Godot 4 Fundamentals again with a finished program. The course Your First Game Jam, for the category Publishing, needs them, too.

Five categories have no complete course yet: Unity, Unreal, GameMaker, Clickteam and publishing. [COURSE_STATUS.md](COURSE_STATUS.md) shows them. The engines among them need their own recorder.

Still open from the steps before: subtitles in Unity, Unreal, Roblox Studio, GameMaker and Clickteam (section 21; each needs its own recorder, and Roblox the owner's permission), and tutorials for LMMS and REAPER (not installed, so ask the owner before downloading). The owner's own programs and settings stay as they are.

Also open: a second GDScript course, lighting, hitboxes, sound, optimization, large worlds, subtitles and animation in the other engines, Cascadeur (not installed, so ask the owner before downloading), a video for each of the 18 diagrams and 23 game styles, and one each for the idea tab and the Hitboxes part of the Physics Lab.

[VIDEO_STATUS.md](VIDEO_STATUS.md) lists the tasks without a video.

Version 0.9.13 was published on 28 December 2026. The number 0.10.0 was never used. The next release needs a new yes from the owner.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 088.
