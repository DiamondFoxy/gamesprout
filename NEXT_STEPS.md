# Next steps

## Exact next task

Write and record the course about sound in Godot, step 12 in section 32 of [EXPANSION_BRIEF.md](EXPANSION_BRIEF.md). Read its section about sound first.

1. Make a list of the points of the brief, and one task for each. Look at the older audio course, so that nothing is taught twice.
2. The sounds must be our own. Make them with a script, as the pictures are.
3. The videos have no sound yet. Decide first how a learner hears the result: the recorder has to take the sound of the game, and the subtitles have to describe it.
4. Do it like the hitbox course: scenes as text in `scripts/learning-content/`, lessons in a `tutorials-*.mjs`, videos in `scripts/videos/godot/lessons/`, with the common steps from `scripts/videos/godot/moves.mjs`.
5. Play each project first with `play.mjs` in `C:\dev\gs-media\godot-rec`. After recording, look at the whole video (`pair.sh`) and at the scenes that the recorder made (`made.sh`). Record tasks with measured times one at a time.

Step 11 has a second half that is not started: character modeling (section 13). It needs a recorder for Blender, made with Blender's own Python, in a separate folder for its settings. The owner's Blender stays as it is.

After that, in the order of section 32: optimization, large maps and subtitles. Also open: a second GDScript course, lighting and hitboxes in the other engines, a video for each of the 18 diagrams and 23 game styles, and one each for the idea tab and the Hitboxes part of the Physics Lab.

[VIDEO_STATUS.md](VIDEO_STATUS.md) lists the tasks without a video.

Publishing version 0.10.0 is in [RELEASE_0.10.0.md](RELEASE_0.10.0.md) and waits for the owner.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 063.
