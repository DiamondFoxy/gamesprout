# Next steps

## Exact next task

Bring the two short Godot and Blender starter courses to the same level, because their recorders exist: Godot 4 Fundamentals and Blender for Games. After that, 16 courses are complete.

1. Godot 4 Fundamentals has videos for all 6 tasks, but only 3 lessons. Add lessons 4 to 8: scenes and instances, input, a level with tiles, a menu, and the export. Blender for Games has 7 lessons, and no video yet.
2. Record a video for every task with the recorders in `scripts/videos/godot` and `scripts/videos/blender`, with English and Arabic subtitles.
3. Write `content/courses/<course id>.txt` for both, and run `node scripts/content-status.mjs`. It names every part that is missing.
4. Then make new complete courses in the categories that have none: cutscenes, planning, and physics.

Still open from the steps before: subtitles in Unity, Unreal, Roblox Studio, GameMaker and Clickteam (section 21; each needs its own recorder, and Roblox the owner's permission), and tutorials for LMMS and REAPER (not installed, so ask the owner before downloading). The owner's own programs and settings stay as they are.

Also open: a second GDScript course, lighting, hitboxes, sound, optimization, large worlds, subtitles and animation in the other engines, Cascadeur (not installed, so ask the owner before downloading), a video for each of the 18 diagrams and 23 game styles, and one each for the idea tab and the Hitboxes part of the Physics Lab.

[VIDEO_STATUS.md](VIDEO_STATUS.md) lists the tasks without a video.

Publishing version 0.10.0 is in [RELEASE_0.10.0.md](RELEASE_0.10.0.md) and waits for the owner.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 073.
