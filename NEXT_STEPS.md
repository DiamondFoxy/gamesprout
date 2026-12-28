# Next steps

## Exact next task

Complete a course about programming. The category has five courses, and none of them is complete.

1. Choose between C# for Game Developers, which needs a way to run C# without a paid tool, and Inventory & Crafting, which can be made in Godot with the recorder that exists. The second one is quicker.
2. Plan 8 lessons with two tasks each around one small game. For an inventory: items as resources, a bag with a size, stacks, a view of the bag, dragging, a hotbar, recipes, crafting, chests, and saving. The course GDScript for Beginners has a first bag, so go on from there.
3. Record the videos with English and Arabic subtitles, and make the projects to download.
4. Write `content/courses/<course id>.txt`, and run `node scripts/content-status.mjs`. It names every part that is missing. When old lessons are replaced, add the course to `oldLesson` in `scripts/learning-content/build.mjs`, and empty its old pictures in `src/features/learning/device-data.json` and `guest-data.json`.
5. If the owner allows the export templates of Godot (about 1 GB), record the last task of Godot 4 Fundamentals again with a finished program.

Six categories have no complete course yet: programming, Unity, Unreal, GameMaker, Clickteam and publishing. [COURSE_STATUS.md](COURSE_STATUS.md) shows them. The engines among them need their own recorder.

Still open from the steps before: subtitles in Unity, Unreal, Roblox Studio, GameMaker and Clickteam (section 21; each needs its own recorder, and Roblox the owner's permission), and tutorials for LMMS and REAPER (not installed, so ask the owner before downloading). The owner's own programs and settings stay as they are.

Also open: a second GDScript course, lighting, hitboxes, sound, optimization, large worlds, subtitles and animation in the other engines, Cascadeur (not installed, so ask the owner before downloading), a video for each of the 18 diagrams and 23 game styles, and one each for the idea tab and the Hitboxes part of the Physics Lab.

[VIDEO_STATUS.md](VIDEO_STATUS.md) lists the tasks without a video.

Publishing version 0.10.0 is in [RELEASE_0.10.0.md](RELEASE_0.10.0.md) and waits for the owner.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 081.
