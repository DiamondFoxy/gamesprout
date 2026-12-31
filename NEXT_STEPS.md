# Next steps

## Order of the two briefs

On 31 December 2026, the owner gave a new, large brief: [UPDATE_BRIEF.md](UPDATE_BRIEF.md). It begins only after the brief before it, [EXPANSION_BRIEF.md](EXPANSION_BRIEF.md), is finished. So the Glossary, Tutorials, Chapters and Unlocks stay as they are until then. The new brief says not to push to GitHub.

## Exact next task

Complete the course C# for Game Developers. It is not complete, and can be made in Visual Studio Code with .NET 11, which is installed on this computer. With it, the category Programming has all of its present courses complete.

1. Look at its three old lessons and at what GDScript for Beginners and Luau for Beginners teach already. Then plan the lessons with two tasks each around one small game in the terminal that grows step by step: values and text, choices, loops, lists, methods, classes, reading keys, saving, errors and tests. Everything must run with `dotnet run`, without packages from the internet. Say which parts are the same in Unity and Godot, and which are not.
2. Record the videos with English and Arabic subtitles, and make the projects to download.
3. Write `content/courses/<course id>.txt`, and run `node scripts/content-status.mjs`. It names every part that is missing. When old lessons are replaced, add the course to `oldLesson` in `scripts/learning-content/build.mjs`, empty its old pictures in `src/features/learning/device-data.json` and `guest-data.json`, and run `node scripts/art/make-terms.mjs` before the build when there is a new diagram.
4. If the owner allows the export templates of Godot (about 1 GB), record the last task of Godot 4 Fundamentals again with a finished program. The course Your First Game Jam, for the category Publishing, needs them, too. With them and the Android tools, Otter Run from Mobile Game Development could become a real app.

Five categories have no complete course yet: Unity, Unreal, GameMaker, Clickteam and publishing. [COURSE_STATUS.md](COURSE_STATUS.md) shows them. The engines among them need their own recorder.

Still open from the steps before: subtitles in Unity, Unreal, Roblox Studio, GameMaker and Clickteam (section 21; each needs its own recorder, and Roblox the owner's permission), and tutorials for LMMS and REAPER (not installed, so ask the owner before downloading). The owner's own programs and settings stay as they are.

Also open: a second GDScript course, lighting, hitboxes, sound, optimization, large worlds, subtitles and animation in the other engines, Cascadeur (not installed, so ask the owner before downloading), a video for each of the 18 diagrams and 23 game styles, and one each for the idea tab and the Hitboxes part of the Physics Lab.

[VIDEO_STATUS.md](VIDEO_STATUS.md) lists the tasks without a video.

Version 0.9.13 was published on 28 December 2026. The number 0.10.0 was never used. The next release needs a new yes from the owner.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 092.
