# Next steps

## Order of the two briefs

On 31 December 2026, the owner gave a new, large brief: [UPDATE_BRIEF.md](UPDATE_BRIEF.md). It begins only after the brief before it, [EXPANSION_BRIEF.md](EXPANSION_BRIEF.md), is finished. So the Glossary, Tutorials, Chapters and Unlocks stay as they are until then. The new brief says not to push to GitHub.

## Exact next task

Complete the course Multiplayer Basics. It is not complete. It is planned in plain JavaScript in Visual Studio Code, so nothing has to be downloaded.

1. Multiplayer in Godot teaches a real network in one engine. So this course teaches the ideas for every engine, with two players and a server in one page and messages that can be seen: who decides, checks, the ping, lost messages, a buffer, prediction, correction, fair hits, coming back, and a test in a bad network. Its lessons 5 to 8 have tested steps for Unity. Keep them for a course about Unity.
2. Record the videos with English and Arabic subtitles, and make the projects to download.
3. Write `content/courses/<course id>.txt`, and run `node scripts/content-status.mjs`. It names every part that is missing. When old lessons are replaced, add the course to `oldLesson` in `scripts/learning-content/build.mjs`, empty its old pictures in `src/features/learning/device-data.json` and `guest-data.json`, and run `node scripts/art/make-terms.mjs` before the build when there is a new diagram.
4. If the owner allows the export templates of Godot (about 1 GB), record the last task of Godot 4 Fundamentals again with a finished program. The course Your First Game Jam, for the category Publishing, needs them, too. With them and the Android tools, Otter Run from Mobile Game Development could become a real app.

Four categories have no complete course yet: Unity, Unreal, GameMaker and Clickteam. [COURSE_STATUS.md](COURSE_STATUS.md) shows them. Each needs its own recorder.

Still open from the steps before: subtitles in Unity, Unreal, Roblox Studio, GameMaker and Clickteam (section 21; each needs its own recorder, and Roblox the owner's permission), and tutorials for LMMS and REAPER (not installed, so ask the owner before downloading). The owner's own programs and settings stay as they are.

Also open: a second GDScript course, lighting, hitboxes, sound, optimization, large worlds, subtitles and animation in the other engines, Cascadeur (not installed, so ask the owner before downloading), a video for each of the 18 diagrams and 23 game styles, and one each for the idea tab and the Hitboxes part of the Physics Lab.

[VIDEO_STATUS.md](VIDEO_STATUS.md) lists the tasks without a video.

Version 0.9.13 was published on 28 December 2026. The number 0.10.0 was never used. The next release needs a new yes from the owner.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 097.
