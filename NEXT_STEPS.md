# Next steps

## Exact next task

Make the first complete course about planning a game. It is the only category without a complete course. The Game Planner of the app is ready for it, and draw.io has a recorder.

1. Plan 8 lessons with two tasks each for a course Plan Your Game: an idea in one sentence, players and goals, the core loop, a list of features and what to leave out, diagrams of levels and menus, a prototype on paper, milestones and time, and testing with people. It should work with any engine.
2. Decide what each video shows: the Game Planner of the app, draw.io, or both. See `scripts/videos` for the recorders that exist.
3. Write the tutorials, record the videos with English and Arabic subtitles, and make the files to download, such as templates.
4. Write `content/courses/<course id>.txt`, and run `node scripts/content-status.mjs`. It names every part that is missing.
5. If the owner allows the export templates of Godot (about 1 GB), record the last task of Godot 4 Fundamentals again with a finished program.

Still open from the steps before: subtitles in Unity, Unreal, Roblox Studio, GameMaker and Clickteam (section 21; each needs its own recorder, and Roblox the owner's permission), and tutorials for LMMS and REAPER (not installed, so ask the owner before downloading). The owner's own programs and settings stay as they are.

Also open: a second GDScript course, lighting, hitboxes, sound, optimization, large worlds, subtitles and animation in the other engines, Cascadeur (not installed, so ask the owner before downloading), a video for each of the 18 diagrams and 23 game styles, and one each for the idea tab and the Hitboxes part of the Physics Lab.

[VIDEO_STATUS.md](VIDEO_STATUS.md) lists the tasks without a video.

Publishing version 0.10.0 is in [RELEASE_0.10.0.md](RELEASE_0.10.0.md) and waits for the owner.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 077.
