# Next steps

## Exact next task

Complete Game Design Basics. The category fundamentals has four courses and none of them is complete, and beginners start here.

1. Read its three lessons in `scripts/learning-content/tutorials-a.mjs`. They show every engine and have no videos. Decide whether they stay, and which lessons are missing. Do not repeat Plan Your Game, which covers the idea, the core loop on paper, features, milestones and tests with people.
2. Plan 8 lessons with two tasks each around one small game in Godot, in which the learner changes numbers and rules and feels the difference: risk and reward, difficulty, feedback, fair chances, teaching without text, pacing, meaningful choices, and a final version.
3. Record the videos with English and Arabic subtitles, and make the projects to download.
4. Write `content/courses/game-design-basics.txt`, and run `node scripts/content-status.mjs`. It names every part that is missing.
5. If the owner allows the export templates of Godot (about 1 GB), record the last task of Godot 4 Fundamentals again with a finished program.

Six other categories have no complete course either: programming, Unity, Unreal, GameMaker, Clickteam and publishing. [COURSE_STATUS.md](COURSE_STATUS.md) shows them. The engines among them need their own recorder.

Still open from the steps before: subtitles in Unity, Unreal, Roblox Studio, GameMaker and Clickteam (section 21; each needs its own recorder, and Roblox the owner's permission), and tutorials for LMMS and REAPER (not installed, so ask the owner before downloading). The owner's own programs and settings stay as they are.

Also open: a second GDScript course, lighting, hitboxes, sound, optimization, large worlds, subtitles and animation in the other engines, Cascadeur (not installed, so ask the owner before downloading), a video for each of the 18 diagrams and 23 game styles, and one each for the idea tab and the Hitboxes part of the Physics Lab.

[VIDEO_STATUS.md](VIDEO_STATUS.md) lists the tasks without a video.

Publishing version 0.10.0 is in [RELEASE_0.10.0.md](RELEASE_0.10.0.md) and waits for the owner.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 079.
