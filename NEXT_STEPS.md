# Next steps

## Exact next task

Write and record the course about large maps in Godot, step 14 in section 32 of [EXPANSION_BRIEF.md](EXPANSION_BRIEF.md). Read its section 20 first.

1. Make a list of the points of the brief, and one task for each. The optimization course already has GPU instancing, culling, LOD, HLOD, loading in the background and sleeping things. Do not repeat them; build on them: worlds from chunks, terrain, a floating origin, foliage, navigation, physics and characters far away, a budget for memory.
2. Every task needs a measured number before and after. Record these tasks one at a time. Never promise a frame rate for other devices.
3. Do it like the optimization course: `scripts/learning-content/optimize.mjs` has the label with the numbers and the helpers for 3D scenes. `play2.mjs` in `C:\dev\gs-media\godot-rec` measures the projects one after the other, and `runs.py` shows the numbers at the end of each run in the videos.
4. After recording, look at the whole video (`pair.sh`), and check the tab row at the end for a red or yellow Debugger.

Still open from the steps before: character modeling (section 13), and reducing polygons, decimation, retopology (section 18) and animation (section 19), all with a recorder for Blender, made with Blender's own Python, in a separate folder for its settings; and tutorials for Audacity (installed here), LMMS and REAPER (not installed, so ask the owner before downloading). The owner's own programs and settings stay as they are.

After that: subtitles. Also open: a second GDScript course, lighting, hitboxes, sound and optimization in the other engines, a video for each of the 18 diagrams and 23 game styles, and one each for the idea tab and the Hitboxes part of the Physics Lab.

[VIDEO_STATUS.md](VIDEO_STATUS.md) lists the tasks without a video.

Publishing version 0.10.0 is in [RELEASE_0.10.0.md](RELEASE_0.10.0.md) and waits for the owner.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 065.
