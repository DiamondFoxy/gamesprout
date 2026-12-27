# Next steps

## Exact next task

Make the first courses complete, section 3 of [EXPANSION_BRIEF.md](EXPANSION_BRIEF.md). 14 courses already have a video, pictures, questions and files for every task (`courses` in `e2e/video-courses.spec.ts`), but no course has all parts of section 3. It needs no recordings and no downloads.

1. Read section 3, and compare it with one of these courses. Write down which parts are missing.
2. Add them to the course page and its data: an introduction, what you will learn, the software and knowledge you need, the time, a summary for each lesson, a final test, and a final project with a list to check your own work. The words of the glossary can be linked.
3. Write the texts for one course first, and look at it as a guest, a learner and an admin. Then write the others.
4. Let `scripts/content-status.mjs` count a course as complete only when all parts are there and tested.

Still open from the steps before: subtitles in Unity, Unreal, Roblox Studio, GameMaker and Clickteam (section 21; each needs its own recorder, and Roblox the owner's permission), and tutorials for LMMS and REAPER (not installed, so ask the owner before downloading). The owner's own programs and settings stay as they are.

Also open: a second GDScript course, lighting, hitboxes, sound, optimization, large worlds, subtitles and animation in the other engines, Cascadeur (not installed, so ask the owner before downloading), a video for each of the 18 diagrams and 23 game styles, and one each for the idea tab and the Hitboxes part of the Physics Lab.

[VIDEO_STATUS.md](VIDEO_STATUS.md) lists the tasks without a video.

Publishing version 0.10.0 is in [RELEASE_0.10.0.md](RELEASE_0.10.0.md) and waits for the owner.

The Arabic review needs a fluent speaker. Send them `src/i18n/ar.json` and `content/ai/arabic.json`; when they are finished, set `reviewed: true` in `src/i18n/index.ts` to remove the notice.

## After that

Follow [REMAINING_TASKS.md](REMAINING_TASKS.md), then make checkpoint 072.
